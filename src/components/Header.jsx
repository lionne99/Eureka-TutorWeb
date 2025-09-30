import "./Header.css";
import { Link } from "react-router-dom";

function Header(props) {
  return (
    <div className="header-container">
      <h1>The 'Aha!' is Closer Than You Think.</h1>
      <p>
        Get instant answers from our AI assistant or in-depth explanations from
        our expert tutors.
      </p>
      <Link to="signup" className="header-button">
        SIGN UP NOW!
      </Link>
    </div>
  );
}

export default Header;
