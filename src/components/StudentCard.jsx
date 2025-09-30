
import './StudentCard.css';

// A card for each student, showing their name and a badge for new messages.
const StudentCard = ({ student, isSelected, hasNewMessage, onClick }) => {
  return (
    <div
      className={`student-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onClick(student.id)}
    >
      <div className="student-info">
        <div className="student-name">{student.username}</div>
        {hasNewMessage && <span className="new-message-badge">New!</span>}
      </div>
    </div>
  );
};

export default StudentCard;
