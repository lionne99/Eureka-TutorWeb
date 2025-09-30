// src/components/TutorMessagesPage.jsx
import "./TutorMessagesPage.css";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import MessageList from "./MessageList";
import Chat from "./Chat";
import { io } from "socket.io-client";
import axios from "axios";

function TutorMessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const { user, loading, token } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!socketRef.current) {
      const socket = io("http://localhost:3000");
      socketRef.current = socket;

      socket.on("connect", () => {
        console.log(`Connected with ID: ${socket.id}`);
      });

      socket.on("disconnect", () => {
        console.log("Disconnected");
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  const fetchConversations = useCallback(async () => {
    if (loading || !user || !user.id || !token) return;
    try {
      const response = await axios.get(
        "http://localhost:3000/tutor-conversations",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setConversations(response.data);
    } catch (err) {
      console.error("Error fetching tutor conversations:", err);
    }
  }, [loading, user, token]);

  useEffect(() => {
    fetchConversations();

    const handleReceiveMessage = (newMessage) => {
      console.log("Recieved a new message:", newMessage);
      fetchConversations();
    };

    const handleNewConversation = () => {
      console.log("Received a new conversation event.");
      fetchConversations();
    };

    if (socketRef.current) {
      socketRef.current.on("receive_message", handleReceiveMessage);
      socketRef.current.on("conversation_created", handleNewConversation);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.off("receive_message", handleReceiveMessage);
        socketRef.current.off("conversation_created", handleNewConversation);
      }
    };
  }, [fetchConversations]);

  useEffect(() => {
    if (user?.id && socketRef.current) {
      socketRef.current.emit("register_user", user.id);
    }
  }, [user, socketRef]);

  if (loading) {
    return <div>Loading...</div>;
  }

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    if (socketRef.current && conversation?.id) {
      socketRef.current.emit("join_room", conversation.id);
    }
  };

  return (
    <div className="tutor-messages-container">
      <div className="message-list-panel">
        <MessageList
          conversations={conversations}
          onSelectConversation={handleSelectConversation}
        />
      </div>
      <div className="chat-window-panel">
        {selectedConversation ? (
          <Chat
            room={selectedConversation.id}
            recipientName={selectedConversation.studentName}
            socket={socketRef.current}
            role="tutor"
          />
        ) : (
          <p>Select a student to start a chat.</p>
        )}
      </div>
    </div>
  );
}

export default TutorMessagesPage;