import { useState } from "react";
import "./SignupPage.css";
import { Link } from "react-router-dom";

function SignupPage() {
  const [selectedRole, setSelectedRole] = useState("");

  const handleTutorClick = () => {
    setSelectedRole("tutor");
  };

  const handleStudentClick = () => {
    setSelectedRole("student");
  };

  return (
    <div className="signup-wrapper">
      <div className="role-selection-card">
        <h2 className="signup-title">Sign Up As:</h2>
        <div className="role-options">
          <Link
            onClick={handleTutorClick}
            to="/signup/tutor"
            className="role-button"
          >
            Tutor
          </Link>
          <Link
            onClick={handleStudentClick}
            to="/signup/student"
            className="role-button"
          >
            Student
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
