import "./FeatureCard.css";

function FeatureCard(props) {
  return (
    <div className="feature-card">
      <div className="inner-card">
        {props.icon}
        <h3>{props.heading}</h3>
        <p>{props.text}</p>
      </div>
    </div>
  );
}

export default FeatureCard;
