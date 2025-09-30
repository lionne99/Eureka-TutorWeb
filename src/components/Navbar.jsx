// Navbar.jsx
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import { useAuth } from "../context/AuthContext";
import { UilBookOpen, UilBars, UilMultiply } from "@iconscout/react-unicons";
import { useState } from "react";

function Navbar(props) {
  // State to manage the mobile menu's open/closed state
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const location = useLocation();
  const { logout } = useAuth();
  const isLoginPage = location.pathname === "/login";
  const isSignupPage = location.pathname.startsWith("/signup");

  const handleLogout = () => {
    logout();
    // Close the menu after logging out
    setIsMenuOpen(false);
  };

  // Toggle the mobile menu's state
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Close the menu when a link is clicked
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Determine the destination for the brand link based on authentication state
  const brandLinkTo = props.isAuthenticated ? "/dashboard" : "/";

  const showMiddleLinks = !isLoginPage && !isSignupPage;
  const buttonsContainerClass = `navbar-buttons ${!showMiddleLinks ? "centered" : ""}`;

  return (
    <nav className="navbar">
      {/* Brand Section (Left) */}
      <div className="navbar-brand-container">
        <UilBookOpen className="navbar-book-icon" size="32" color="#002ea3" />
        <Link to={brandLinkTo} className="navbar-brand" onClick={closeMenu}>
          EUREKA!
        </Link>
      </div>

      {props.isAuthenticated ? (
        <>
          {/* Hamburger menu icon, only visible on mobile when logged in */}
          <div className="hamburger-menu" onClick={toggleMenu}>
            {isMenuOpen ? (
              <UilMultiply size="32" color="#002ea3" />
            ) : (
              <UilBars size="32" color="#002ea3" />
            )}
          </div>

          {/* Authenticated links container */}
          <div
            className={`navbar-authenticated-links ${isMenuOpen ? "open" : ""}`}
          >
            <div className="navbar-middle-links">
              <Link to="/dashboard" className="nav-button" onClick={closeMenu}>
                DASHBOARD
              </Link>
              <Link to="/ai-chat" className="nav-button" onClick={closeMenu}>
                AI CHAT
              </Link>
              <Link to="/human-chat" className="nav-button" onClick={closeMenu}>
                LIVE CHAT
              </Link>
            </div>
            <div className="navbar-buttons">
              <button onClick={handleLogout} className="nav-button">
                LOG OUT
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div
            className={`navbar-unauthenticated-links ${showMiddleLinks ? "" : "no-middle-links"}`}
          >
            {showMiddleLinks && (
              <div className="navbar-middle-links">
                <a href="#how-it-works" className="nav-button">
                  HOW IT WORKS
                </a>
                <a href="#reviews" className="nav-button">
                  REVIEWS
                </a>
              </div>
            )}
            <div className={buttonsContainerClass}>
              {!isLoginPage && (
                <Link to="/login" className="nav-button">
                  LOGIN
                </Link>
              )}
              {!isSignupPage && (
                <Link to="/signup" className="nav-button">
                  SIGN UP
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </nav>
  );
}

export default Navbar;
