// Footer.jsx
import "./Footer.css";
import { useLocation } from "react-router-dom";

function Footer() {
  const date = new Date().getFullYear();

  const location = useLocation();

  const isLoginOrSignupPage =
    location.pathname === "/login" ||
    location.pathname.startsWith("/signup");

  return !isLoginOrSignupPage ? (
    <footer>
      <div className="footer-top">
        <span id="at-symbol">@</span>
        <div className="contact-and-location-group">
          <div>
            <h3>Contact</h3>
            <a href="mailto:example@gmail.com">example@gmail.com</a>
          </div>
          <div>
            <h3>Location</h3>
            <a href="#">Ottawa, Canada</a>
          </div>
        </div>
      </div>
      <h4>Copyright @{date}</h4>
    </footer>
  ) : null;
}

export default Footer;