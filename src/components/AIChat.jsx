// AIChat.jsx

import "./AIChat.css";
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import ScrollToBottom from "react-scroll-to-bottom";

function AIChat() {
  const url = "http://localhost:3000";

  const [messages, setMessages] = useState([]);
  const [newInputValue, setNewInputValue] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // This is no longer needed with react-scroll-to-bottom
    // messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const newMessage = async (e) => {
    e.preventDefault();
    if (!newInputValue.trim()) return;

    const userMessage = {
      text: newInputValue,
      sender: "user",
    };

    const updatedMessagesWithUser = [...messages, userMessage];
    setMessages(updatedMessagesWithUser);
    setNewInputValue("");

    try {
      const response = await axios.post(
        url + "/ai-chat",
        updatedMessagesWithUser
      );

      const aiMessage = {
        text: response.data.text,
        sender: "ai",
      };

      setMessages([...updatedMessagesWithUser, aiMessage]);
    } catch (err) {
      console.error("Error sending message to AI:", err);
      setMessages([
        ...updatedMessagesWithUser,
        {
          text: "Sorry, I'm having trouble connecting right now.",
          sender: "ai",
        },
      ]);
    }
  };

  return (
    <div className="chat-container">
      <h1 className="chat-header">Chat With AI</h1>
      <ScrollToBottom className="scroll-to-bottom">
        <div className="messages-display">
          <div className="message-spacer"></div>
          {messages.map((message, index) => (
            <div
              key={index}
              className={"message-container " + message.sender}
            >
              <p className="message-content">{message.text}</p>
            </div>
          ))}
        </div>
        
      </ScrollToBottom>
      <form onSubmit={newMessage} className="input-form">
        <input
          type="text"
          placeholder="Message..."
          value={newInputValue}
          onChange={(e) => setNewInputValue(e.target.value)}
          className="message-input"
        />
        <input type="submit" value="Send" className="send-button" />
      </form>
    </div>
  );
}

export default AIChat;
