import "./Reviews.css";
import Carousel from "react-multi-carousel";
import 'react-multi-carousel/lib/styles.css';
import ReviewCard from "./ReviewCard";

function Reviews() {
  const responsiveCarousel = {
    desktop: {
      breakpoint: {max: 3000, min: 1024},
      items: 3,
      slidesToSlide: 1
    },
    tablet: {
      breakpoint: { max: 1024, min: 464 },
      items: 2,
      slidesToSlide: 1
    },
    mobile: {
      breakpoint: { max: 464, min: 0 },
      items: 1,
      slidesToSlide: 1
    }
  };
  const reviewData = [
    { text: "This product exceeded my expectations! Highly recommend it to everyone.", person: "Alice Johnson" },
    { text: "A truly fantastic experience. The quality is exceptional and customer service is top-notch.", person: "Bob Williams" },
    { text: "I'm so impressed with this. It's exactly what I needed and works perfectly.", person: "Charlie Brown" },
    { text: "Great value for money. It's durable and looks great too!", person: "Diana Prince" },
    { text: "Absolutely love it! It's made my daily routine so much easier.", person: "Eve Adams" },
    { text: "Couldn't be happier with my purchase. Five stars all the way!", person: "Frank Miller" },
  ];
  return (
    <section id="reviews">
      <h1>Reviews</h1>
      <div className="carousel-container">
        <Carousel
          responsive={responsiveCarousel}
          infinite={true}
          autoPlay={true}
          autoPlaySpeed={10}
          keyBoardControl={true}
          customTransition="transform 3000ms ease-in-out"
          transitionDuration={3000}
          containerClass="carousel-with-padding"
          removeArrowOnDeviceType={["tablet", "mobile"]}
          dotListClass="custom-dot-list-style"
          itemClass="carousel-item-padding-40-px"
        >
        {reviewData.map((review, index) => (
          <ReviewCard key={index} text={review.text} person={review.person} />
        ))}
        </Carousel>
      </div>
    </section>
  );
}

export default Reviews;
