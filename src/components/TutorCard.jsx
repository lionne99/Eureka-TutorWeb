// src/components/TutorCard.jsx (Corrected)
import "./TutorCard.css";

// Destructure the `tutor` object directly for cleaner access to its properties
function TutorCard({ tutor, onChatClick }) { 
  const handleChat = () => {
    onChatClick(tutor);
  };

  return (
    <div className="tutor-card">
      <h3 className="tutor-username">{tutor.username}</h3>
      <div className="tutor-info">
        <p>
          <strong>Grades:</strong> {(tutor.grades || []).join(", ")}
        </p>
        <p>
          <strong>Subjects:</strong> {(tutor.subjects || []).join(", ")}
        </p>
      </div>
      <button onClick={handleChat} className="chat-button">
        CHAT
      </button>
    </div>
  );
}

export default TutorCard;