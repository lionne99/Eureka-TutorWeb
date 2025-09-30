import DropDown from "./DropDown";
import { Link } from "react-router-dom";
import LabelInput from "./LabelInput";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function StudentPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordText, setShowPasswordText] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();

  const handleGradeChange = (selectedOptions) => {
    setSelectedGrades(selectedOptions);
  };

  async function handleStudentSignupSubmit(event) {
    event.preventDefault();

    let gradesData = [];

    setError("");
    setSuccess("");
    setIsLoading(true);

    if (selectedGrades) {
      gradesData = [selectedGrades.value];
    } else {
    }

    const userData = {
      username: username,
      password: password,
      grades: gradesData,
      role: "student",
    };

    try {
      const response = await axios.post(
        "http://localhost:3000/signup/student",
        userData
      );

      const { token, user } = response.data;

      login(user, token);

      setSuccess("Successful account creation");

      setUsername("");
      setPassword("");
      setSelectedGrades([]);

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
    <form onSubmit={handleStudentSignupSubmit} className="signup-form-card">
      <h2 className="signup-title">Student Signup</h2>
      <div className="form-group">
        <label htmlFor="grades">Grades:</label>
        <DropDown
          id="grades"
          isMulti={false}
          placeholder="Select grade..."
          value={selectedGrades}
          onChange={handleGradeChange}
          options={[
            { value: "Kindergarten", label: "Kindergarten" },
            { value: "Grade 1", label: "Grade 1" },
            { value: "Grade 2", label: "Grade 2" },
            { value: "Grade 3", label: "Grade 3" },
            { value: "Grade 4", label: "Grade 4" },
            { value: "Grade 5", label: "Grade 5" },
            { value: "Grade 6", label: "Grade 6" },
            { value: "Grade 7", label: "Grade 7" },
            { value: "Grade 8", label: "Grade 8" },
            { value: "Grade 9", label: "Grade 9" },
            { value: "Grade 10", label: "Grade 10" },
            { value: "Grade 11", label: "Grade 11" },
            { value: "Grade 12", label: "Grade 12" },
          ]}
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
      <button disabled={isLoading} type="submit">
        {isLoading ? "Signing up" : "Sign up"}
      </button>
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      <Link to="/signup" className="back-link">Back</Link>
    </form>
  );
}

export default StudentPage;
