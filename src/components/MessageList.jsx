import React from 'react';
import './MessageList.css';

function MessageList({ conversations, onSelectConversation }) {
  return (
    <div className="message-list-container">
      <h2>Conversations</h2>
      <ul className="conversations-list">
        {conversations.length > 0 ? (
          conversations.map((conversation) => (
            <li
              key={conversation.id}
              className={`conversation-item ${conversation.unreadCount > 0 ? 'unread' : ''}`}
              onClick={() => onSelectConversation(conversation)}
            >
              <div className="conversation-info">
                <span className="student-name">{conversation.studentName}</span>
                <p className="last-message">{conversation.lastMessage || 'No messages yet.'}</p>
              </div>
              {conversation.unreadCount > 0 && (
                <span className="unread-badge">{conversation.unreadCount}</span>
              )}
            </li>
          ))
        ) : (
          <p className="no-conversations">No active conversations.</p>
        )}
      </ul>
    </div>
  );
}

export default MessageList;