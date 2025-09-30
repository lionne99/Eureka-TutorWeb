// src/components/FindTutor.jsx
import "./FindTutor.css";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Chat from "./Chat"; // Ensure this is the correct component
import DropDown from "./DropDown";
import axios from "axios";
import TutorCard from "./TutorCard";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import {
  query,
  collection,
  where,
  getDocs,
  setDoc,
  doc,
  getDoc,
} from "firebase/firestore";

function FindTutor() {
  const socketRef = useRef(null);
  const { user, loading, token } = useAuth();

  const [hasJoined, setHasJoined] = useState(false);
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [recipientName, setRecipientName] = useState("");

  useEffect(() => {
    if (!socketRef.current) {
      const socket = io("http://localhost:3000");
      socketRef.current = socket;

      console.log("Connecting to server...");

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

  const [room, setRoom] = useState("");

  const createRoomId = (tutorId, studentId) => {
    const sortedIds = [tutorId, studentId].sort();
    return `chat-${sortedIds[0]}-${sortedIds[1]}`;
  };

  const handleChatClick = async (tutor) => {
    if (!user || !user.id) {
      console.error("User missing");
      return;
    }

    try {
      // Make a POST request to your new backend endpoint
      const response = await axios.post(
        "http://localhost:3000/create-conversation",
        {
          tutorId: tutor.id,
          studentId: user.id,
          tutorName: tutor.username,
          studentName: user.username,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`, // Pass the JWT token
          },
        }
      );

      const roomToJoin = response.data.roomId; // Get the room ID from the backend response

      setRoom(roomToJoin);
      setRecipientName(tutor.username);
      setHasJoined(true);

      if (socketRef.current) {
        socketRef.current.emit("join_room", roomToJoin);
      }
    } catch (error) {
      console.error("Error creating chat conversation:", error);
      // Handle the error (e.g., show a user-friendly message)
    }
  };

  const getTutors = async () => {
    const gradesToSend = selectedGrades.map((grade) => grade.value);
    const subjectsToSend = selectedSubjects.map((subject) => subject.value);

    try {
      const response = await axios.post("http://localhost:3000/get-tutor", {
        grades: gradesToSend,
        subjects: subjectsToSend,
      });
      setTutors(response.data);
    } catch (err) {
      console.error("Error fetching tutors:", err);
    }
  };

  if (loading) {
    return <div>Loading</div>;
  }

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

  const handleGradeChange = (selectedOptions) => {
    setSelectedGrades(selectedOptions);
    setSelectedSubjects([]);
  };

  const handleSubjectChange = (selectedOptions) => {
    setSelectedSubjects(selectedOptions);
  };

  return (
    <div className="find-tutor-container">
      {!hasJoined ? (
        <>
          <div className="dropdown-container">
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
            <DropDown
              isMulti={true}
              id="subjects"
              value={selectedSubjects}
              onChange={handleSubjectChange}
              placeholder="Select subjects..."
              options={subjectOptions}
            />
            <button onClick={getTutors} className="nav-button">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="23"
                height="23"
                fill="currentColor"
                className="bi bi-search"
                viewBox="0 0 16 16"
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </button>
          </div>
          {tutors.length > 0 && (
            <div className="tutor-cards-container">
              <h3>Found Tutors:</h3>
              {tutors.map((tutor) => (
                <TutorCard
                  key={tutor.id}
                  tutor={tutor}
                  onChatClick={handleChatClick}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <Chat
          socket={socketRef.current}
          room={room}
          recipientName={recipientName}
          role="student"
        />
      )}
    </div>
  );
}

export default FindTutor;
