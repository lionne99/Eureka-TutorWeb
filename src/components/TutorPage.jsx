import "./TutorPage.css";
import { Link } from "react-router-dom";
import LabelInput from "./LabelInput";
import DropDown from "./DropDown";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function TutorPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordText, setShowPasswordText] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();

  const handleGradeChange = (selectedOptions) => {
    setSelectedGrades(selectedOptions);
    setSelectedSubjects([]); // Reset subjects when grades change for a better user experience
  };

  const handleSubjectChange = (selectedOptions) => {
    setSelectedSubjects(selectedOptions);
  };

  // Corrected logic for subjectOptions
  const gradeValues = selectedGrades.map((grade) => grade.value);
  const hasLessThanHighSchool = gradeValues.some((grade) => grade < 9);
  const maxGrade = gradeValues.length > 0 ? Math.max(...gradeValues) : null;

  let subjectOptions = [];

  if (maxGrade === null) {
    subjectOptions = []; // No grades selected
  } else if (maxGrade < 9) {
    subjectOptions = [
      { value: "Mathematics", label: "Mathematics" },
      { value: "English", label: "English" },
      { value: "Social Studies", label: "Social Studies" },
      { value: "Science", label: "Science" },
    ];
  } else if (maxGrade >= 9 && hasLessThanHighSchool) {
    subjectOptions = [
      { value: "Mathematics", label: "Mathematics" },
      { value: "English", label: "English" },
      { value: "Social Studies", label: "Social Studies" },
      { value: "Science", label: "Science" },
      { value: "Physics", label: "Physics" },
      { value: "Chemistry", label: "Chemistry" },
      { value: "Biology", label: "Biology" },
    ];
  } else if (maxGrade >= 9 && !hasLessThanHighSchool) {
    subjectOptions = [
      { value: "Mathematics", label: "Mathematics" },
      { value: "English", label: "English" },
      { value: "Social Studies", label: "Social Studies" },
      { value: "Physics", label: "Physics" },
      { value: "Chemistry", label: "Chemistry" },
      { value: "Biology", label: "Biology" },
    ];
  }

  async function handleTutorSignupSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);
    const userData = {
      username: username,
      password: password,
      grades: selectedGrades.map((grade) => grade.value),
      subjects: selectedSubjects.map((subject) => subject.value),
      role: "tutor",
    };
    try {
      const response = await axios.post(
        "http://localhost:3000/signup/tutor",
        userData
      );
      const { token, user } = response.data;
      login(user, token);
      setSuccess("Successful account creation");
      setUsername("");
      setPassword("");
      setSelectedGrades([]);
      setSelectedSubjects([]);
      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        if (err.response.status === 409) {
          setError("User already exists");
        } else if (err.response.status === 400 && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError(
            err.response.data.message || "Signup failed. Please try again."
          );
        }
      } else if (err.request) {
        setError("Network error. Please check your internet connection.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }
  function toggleShowPassword() {
    setShowPasswordText((prev) => !prev);
  }

  return (
    <form onSubmit={handleTutorSignupSubmit} className="signup-form-card">
      <h2 className="signup-title">Tutor Signup</h2>
      <div className="form-group">
        <label htmlFor="grades">Grades:</label>
        <DropDown
          isMulti={true}
          id="grades"
          value={selectedGrades}
          onChange={handleGradeChange}
          placeholder="Select grades..."
          options={[
            { value: 0, label: "Kindergarten" },
            { value: 1, label: "Grade 1" },
            { value: 2, label: "Grade 2" },
            { value: 3, label: "Grade 3" },
            { value: 4, label: "Grade 4" },
            { value: 5, label: "Grade 5" },
            { value: 6, label: "Grade 6" },
            { value: 7, label: "Grade 7" },
            { value: 8, label: "Grade 8" },
            { value: 9, label: "Grade 9" },
            { value: 10, label: "Grade 10" },
            { value: 11, label: "Grade 11" },
            { value: 12, label: "Grade 12" },
          ]}
        />
      </div>
      <div className="form-group">
        <label htmlFor="subjects" className="subjects-label">
          Subjects:
        </label>
        <DropDown
          isMulti={true}
          id="subjects"
          value={selectedSubjects}
          onChange={handleSubjectChange}
          placeholder="Select subjects..."
          options={subjectOptions}
        />
      </div>
      <LabelInput
        for="username"
        text="Username:"
        placeholder="Enter username..."
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <LabelInput
        signup={true}
        type={showPasswordText ? "text" : "password"}
        for="password"
        text="Password:"
        placeholder="Enter password..."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="password-checkbox-container">
        <label htmlFor="showPasswordCheckbox" className="password-label">
          <input
            type="checkbox"
            id="showPasswordCheckbox"
            onChange={toggleShowPassword}
            checked={showPasswordText}
          />
          Show Password
        </label>
      </div>
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Signing Up..." : "Sign Up"}
      </button>
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      <Link to="/signup" className="back-link">
        Back
      </Link>
    </form>
  );
}

export default TutorPage;
