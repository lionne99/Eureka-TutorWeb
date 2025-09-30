import "./Chat.css";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Chat({ room, recipientName, socket, role }) {
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const [studentIsJoined, setStudentIsJoined] = useState(false);
  const { user, token } = useAuth();
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  // This useEffect fetches initial messages from the backend
  useEffect(() => {
    const fetchMessages = async () => {
      if (!room || !token) return;
      try {
        const response = await axios.get(
          `http://localhost:3000/messages/${room}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        // Correctly set the message list here
        setMessageList(response.data);
      } catch (err) {
        console.error("Failed to fetch initial messages:", err);
      }
    };
    fetchMessages();
  }, [room, token]);

  // This useEffect sets up the Socket.IO listener for new messages
  useEffect(() => {
    const handleReceiveMessage = (data) => {
      // Use a functional update to ensure you have the latest state
      setMessageList((list) => [...list, data]);
    };

    if (socket) {
      socket.on("receive_message", handleReceiveMessage);
    }

    return () => {
      if (socket) {
        socket.off("receive_message", handleReceiveMessage);
      }
    };
  }, [socket]);

  // This useEffect scrolls to the bottom of the chat window
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageList]);

  const sendMessage = async () => {
    // This conditional check was incorrect, it should be a positive check
    if (currentMessage.trim() === "") return;
    if (!user || !token) return; // Add a check for user and token

    const messageData = {
      room: room,
      authorId: user.id,
      authorName: user.username,
      message: currentMessage,
      time: new Date(Date.now()).toISOString(),
      read: false,
    };

    try {
      await axios.post("http://localhost:3000/send-message", messageData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Do not optimistically update here, as the socket will handle it.
      // Reset the input field.
      setCurrentMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  useEffect(() => {
    if (socket) {
      socket.on("student_joined_call", () => {
        setStudentIsJoined(true);
      });
    }

    return () => {
      if (socket) {
        socket.off("student_joined_call");
      }
    };
  }, [socket]);

  useEffect(() => {
    if(socket) {
      socket.on("student_joined_call_tutor", () => {
        console.log("Student has joined the call");
        setStudentIsJoined(true);
      });
    }

    return () => {
      if(socket) {
        socket.off("student_joined_call_tutor")
      }
    }
  })

  const handleCallClick = () => {
    navigate(`video-call/${room}`);
    setStudentIsJoined(true);
    if (socket) {
      socket.emit("student_joined_call", { room });
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h1>Chatting with {recipientName}</h1>
        {role === "student" && (
          <button className="call-button" onClick={handleCallClick}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className="telephone bi bi-telephone-fill"
              viewBox="0 0 16 16"
            >
              <path
                fillRule="evenodd"
                d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z"
              />
            </svg>
          </button>
        )}
        {role === "tutor" && studentIsJoined && (
          <button className="call-button" onClick={handleCallClick}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className="telephone bi bi-telephone-fill"
              viewBox="0 0 16 16"
            >
              <path
                fillRule="evenodd"
                d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="chat-body">
        {messageList.map((messageContent, index) => {
          const isUser = messageContent.authorId === user.id;
          return (
            <div
              key={index}
              className={`message-container ${isUser ? "user-message" : "other-message"}`}
            >
              <p className="message-content">{messageContent.message}</p>
            </div>
          );
        })}
        <div ref={chatEndRef}></div>
      </div>
      <div className="chat-footer">
        <input
          type="text"
          value={currentMessage}
          placeholder="Message..."
          onChange={(event) => setCurrentMessage(event.target.value)}
          onKeyDown={(event) => {
            event.key === "Enter" && sendMessage();
          }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default Chat;
