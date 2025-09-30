import "./ReviewCard.css";
import StarRatingSvg from "./StarRatingSvg";

function ReviewCard(props) {
  return (
    <div className="review-card">
      <div className="inner-review-card">
        <StarRatingSvg />
        <p>{props.text}</p>
        <div className="person">
          <p>- {props.person}</p>
        </div>
      </div>
    </div>
  );
}

export default ReviewCard;
