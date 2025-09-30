import express from "express";
import pg from "pg";
import bcrypt from "bcrypt";
import env from "dotenv";
import cors from "cors";
import jwt from "jsonwebtoken";
import { OpenAI } from "openai";
import http from "http";
import { Server } from "socket.io";
import { createRequire } from "module";
import admin from "firebase-admin";

const require = createRequire(import.meta.url);
const serviceAccount = require("./tutorweb-chat-firebase-adminsdk-fbsvc-ed3c692cb3.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const dbFirestore = admin.firestore();

const app = express();
const server = http.createServer(app);
const port = 3000;
const saltRounds = 10;

env.config();

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  socket.on("join_room", (data) => {
    socket.join(data);
    if (data !== "") {
      socket.join(data);
      console.log(`User with ID ${socket.id} joined room ${data}`);
    } else {
      console.log(`User with ID ${socket.id} tried to join an empty room`);
    }
  });

  socket.on("register_user", (userId) => {
    socket.join(userId);
    console.log(`User with ID ${userId} registered their socket`);
  });

  socket.on("send_message", (data) => {
    socket.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected", socket.id);
  });

  socket.on("student_joined_call", ({room}) => {
    console.log(`Student in room ${room} is initiating call`);
    socket.to(room).emit("student_joined_call_tutor");
  })
});

const db = new pg.Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

db.connect();

const jwtSecret = process.env.JWT_SECRET;

app.post("/signup/tutor", async (req, res) => {
  const { username, password, grades, subjects, role } = req.body;

  if (!username || !password || !grades || !subjects) {
    return res.status(400).json({
      message: "Username, password, grades, and subjects must be specified.",
    });
  }

  try {
    const userExists = await db.query("SELECT * FROM users WHERE username=$1", [
      username,
    ]);

    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: "User already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUserResult = await db.query(
      "INSERT INTO users (username, password, role, grades, subjects) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, role",
      [username, hashedPassword, role, grades, subjects]
    );

    const user = newUserResult.rows[0];
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      jwtSecret,
      { expiresIn: "24h" }
    );
    res.status(201).json({
      message: "Account created successfully",
      token: token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Server err during signup. Please try again." });
  }
});

app.post("/signup/student", async (req, res) => {
  const { username, password, grades, role } = req.body;

  if (!username || !password || !grades) {
    return res
      .status(400)
      .json({ message: "Username, password and grades must be specified." });
  }

  try {
    const userExists = await db.query("SELECT * FROM users WHERE username=$1", [
      username,
    ]);

    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: "User already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUserResult = await db.query(
      "INSERT INTO users (username, password, role, grades) VALUES ($1, $2, $3, $4) RETURNING id, username, role",
      [username, hashedPassword, role, grades]
    );

    const user = newUserResult.rows[0];
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      jwtSecret,
      { expiresIn: "24h" }
    );
    res.status(201).json({
      message: "Account created successfully",
      token: token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Server err during signup. Please try again." });
  }
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (username.length === 0 || password.length === 0) {
    return res.status(400).json({ message: "Please enter credentials." });
  }

  try {
    const userExists = await db.query("SELECT * FROM users WHERE username=$1", [
      username,
    ]);
    if (userExists.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const user = userExists.rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (match) {
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        jwtSecret,
        { expiresIn: "24h" }
      );
      return res.status(200).json({
        message: "Login successful",
        token: token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
        },
      });
    } else {
      return res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (err) {
    res
      .status(500)
      .json({ message: "Server err during login. Please try again." });
  }
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null) {
    return res
      .status(401)
      .json({ message: "Access Denied: No token provided." });
  }

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) {
      console.error("JWT verification err: ", err.message);
      return res
        .status(403)
        .json({ message: "Access Denied: Invalid  expired token." });
    }

    req.user = user;
    next();
  });
};

app.post("/ai-chat", async (req, res) => {
  try {
    const messages = req.body;

    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: "No messages provided" });
    }

    const formattedMessages = messages.map((msg) => ({
      role: msg.sender === "ai" ? "assistant" : "user",
      content: msg.text,
    }));

    const messagesForOpenAI = [
      {
        role: "system",
        content:
          "You are an educational assistant. For all school-related questions (math, science, English, history, etc.), provide full steps before providing answer. Encourage the student to think for themselves too, and provide the answer gradually. If the question is not academic or school-related, you must respond with 'I cannot help you with that as I am an educational assistant.'",
      },
      ...formattedMessages,
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: messagesForOpenAI,
    });

    const aiResponseContent = completion.choices[0].message.content;

    res.json({ text: aiResponseContent });
  } catch (err) {
    console.error("Error calling OpenAI API:", err);
    if (err.response) {
      console.error("OpenAI API Response Data:", err.response.data);
      console.error("OpenAI API Response Status:", err.response.status);
    }
    res.status(500).json({ error: "Failed to get response from AI." });
  }
});

app.post("/get-tutor", async (req, res) => {
  const { grades, subjects } = req.body;

  if (!grades || grades.length === 0) {
    return res
      .status(400)
      .json({ message: "Grades and subjects must be provided." });
  }

  try {
    const query = `
      SELECT id, username, grades, subjects
      FROM users
      WHERE role = 'tutor'
      AND grades && $1::text[]
      OR subjects && $2::text[]
    `;
    const result = await db.query(query, [grades, subjects]);

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No tutors found with the selected criteria." });
    }

    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching tutors:", err);
    res.status(500).json({ message: "Server error while fetching tutors." });
  }
});

const createRoomId = (id1, id2) => {
  const sortedIds = [id1, id2].sort();
  return `chat-${sortedIds[0]}-${sortedIds[1]}`;
};

app.post("/create-conversation", authenticateToken, async (req, res) => {
  const { tutorId, studentId, tutorName, studentName } = req.body;

  if (req.user.id !== studentId) {
    return res.status(403).json({ message: "Forbidden: User ID mismatch" });
  }

  const roomToJoin = createRoomId(tutorId, studentId);
  const conversationRef = dbFirestore
    .collection("conversations")
    .doc(roomToJoin);

  try {
    const existingDoc = await conversationRef.get();
    if (!existingDoc.exists) {
      await conversationRef.set({
        id: roomToJoin,
        tutorId,
        studentId,
        tutorName,
        studentName,
      });
    }

    io.to(tutorId).emit("conversation_created", { studentId, studentName });

    res.status(200).json({ roomId: roomToJoin });
  } catch (err) {
    console.error("Error creating/retrieving conversation:", err);
    res
      .status(500)
      .json({ message: "Server error during conversation creation" });
  }
});

app.get("/messages/:roomId", authenticateToken, async (req, res) => {
  const { roomId } = req.params;
  const user = req.user;

  try {
    const conversationRef = dbFirestore.collection("conversations").doc(roomId);
    const conversationDoc = await conversationRef.get();

    if (!conversationDoc.exists) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const conversationData = conversationDoc.data();

    if (
      user.id !== conversationData.studentId &&
      user.id !== conversationData.tutorId
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: Not part of conversation" });
    }

    const messagesRef = conversationRef.collection("messages");
    const snapshot = await messagesRef.orderBy("time", "asc").get();
    const messages = snapshot.docs.map((doc) => doc.data());

    res.status(200).json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ message: "Server error while fetching messages." });
  }
});

app.post("/send-message", authenticateToken, async (req, res) => {
  const { room, authorId, authorName, message, time } = req.body;
  const user = req.user;

  try {
    const conversationRef = dbFirestore.collection("conversations").doc(room);
    const conversationDoc = await conversationRef.get();

    if (!conversationDoc.exists) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const conversationData = conversationDoc.data();
    // Check if the authenticated user is the one sending the message
    if (user.id !== authorId) {
      return res
        .status(403)
        .json({ message: "Forbidden: Message sender ID mismatch." });
    }
    // Also, make sure the user is part of the conversation
    if (
      user.id !== conversationData.studentId &&
      user.id !== conversationData.tutorId
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: User is not part of this conversation." });
    }

    const messagesRef = conversationRef.collection("messages");
    await messagesRef.add({
      authorId,
      authorName,
      message,
      time,
    });

    const messageData = {
      room,
      authorId,
      authorName,
      message,
      time,
    }
     const recipientId =
      authorId === conversationData.tutorId
        ? conversationData.studentId
        : conversationData.tutorId;

    io.to(room).emit("receive_message", messageData);

    io.to(recipientId).emit("receive_message", messageData);

    res.status(200).json({ message: "Message sent successfully." });
  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ message: "Server error while sending message." });
  }
});

app.get("/tutor-conversations", authenticateToken, async (req, res) => {
  const tutorId = req.user.id;

  try {
    const conversationsRef = dbFirestore.collection("conversations");
    const q = conversationsRef.where("tutorId", "==", tutorId);
    const snapshot = await q.get();

    if (snapshot.empty) {
      return res.status(200).json([]);
    }

    const conversations = [];
    for (const doc of snapshot.docs) {
      const conversationData = doc.data();
      const roomId = conversationData.id;

      // Fetch the last message and unread count for each conversation
      const messagesRef = dbFirestore
        .collection("conversations")
        .doc(roomId)
        .collection("messages");
      const lastMessageQuery = messagesRef.orderBy("time", "desc").limit(1);
      const lastMessageSnapshot = await lastMessageQuery.get();
      const lastMessage = lastMessageSnapshot.docs[0]?.data()?.message || "";
      const lastMessageTimestamp =
        lastMessageSnapshot.docs[0]?.data()?.time || null;

      const unreadCountQuery = messagesRef
        .where("read", "==", false)
        .where("authorId", "!=", tutorId);
      const unreadCountSnapshot = await unreadCountQuery.get();
      const unreadCount = unreadCountSnapshot.size;

      conversations.push({
        ...conversationData,
        lastMessage,
        lastMessageTimestamp,
        unreadCount,
      });
    }

    conversations.sort((a, b) => {
      const aTime = a.lastMessageTimestamp || "1970-01-01T00:00:00.000Z";
      const bTime = b.lastMessageTimestamp || "1970-01-01T00:00:00.000Z";
      return new Date(bTime) - new Date(aTime);
    });

    res.status(200).json(conversations);
  } catch (err) {
    console.error("Error fetching tutor conversations:", err);
    res.status(500).json({ message: "Server error fetching conversations." });
  }
});

server.listen(port, () => {
  console.log("Listening");
});
