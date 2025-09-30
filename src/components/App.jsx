import { Route } from "react-router-dom";
import { Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./App.css";
import Navbar from "./Navbar";
import LoginPage from "./LoginPage";
import HomePage from "./HomePage";
import SignupPage from "./SignupPage";
import TutorPage from "./TutorPage";
import StudentPage from "./StudentPage";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard from "./Dashboard";
import Footer from "./Footer";
import AIChat from "./AIChat";
import FindTutor from "./FindTutor";
import VideoCall from "./VideoCall";
import TutorMessagesPage from "./TutorMessagesPage";

function AppContent() {
  const location = useLocation();
  const {isAuthenticated, user, logout} = useAuth();
  let backgroundClass = "";
  if (location.pathname === "/login") {
    backgroundClass = "login-bg";
  } else if (
    location.pathname === "/signup" ||
    location.pathname === "/signup/tutor" ||
    location.pathname === "/signup/student"
  ) {
    backgroundClass = "signup-bg";
  }

  return (
    <div className={`app-container ${backgroundClass}`}>
      <Navbar isAuthenticated={isAuthenticated}/>
      <div className="page-content-wrapper">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signup/tutor" element={<TutorPage />} />
          <Route path="/signup/student" element={<StudentPage />} />

          {/* -----PROTECTED ROUTES----- */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/ai-chat" element={
            <ProtectedRoute>
              <AIChat />
            </ProtectedRoute>
          } />
          <Route path="/human-chat" element={
            <ProtectedRoute>
              {user && user.role === "student" ? <FindTutor /> : <TutorMessagesPage />}
            </ProtectedRoute>
          } />
          <Route path="/human-chat/video-call/:room" element={
            <ProtectedRoute>
              <VideoCall />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
      {!isAuthenticated && <Footer/>}
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
