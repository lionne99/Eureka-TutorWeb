// LoginPage.jsx
import LabelInput from "./LabelInput";
import { useState } from "react";
import "./LoginPage.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordText, setShowPasswordText] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);
    const userData = {
      username: username,
      password: password,
    };
    try {
      const response = await axios.post(
        "http://localhost:3000/login",
        userData
      );

      const { token, user } = response.data;

      login(user, token);

      setSuccess("Successful login");

      setUsername("");
      setPassword("");

      navigate("/dashboard");
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          setError("Credentials not found");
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
    <form onSubmit={handleLogin} className="login-form-card">
      <h2 className="login-title">Log in</h2>
      <LabelInput
        for="username"
        text="Username:"
        placeholder="Enter username..."
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <LabelInput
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
      <a href="/signup" className="signup-link">
        <p>Don't have an account yet? Sign up here</p>
      </a>
      <button disabled={isLoading} type="submit">
        {isLoading ? "Logging in..." : "Log in"}
      </button>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
    </form>
  );
}

export default LoginPage;
