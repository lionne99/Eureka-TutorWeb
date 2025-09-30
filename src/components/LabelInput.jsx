import "./LabelInput.css";

function Input(props) {
  return (
      <div className="label-input-container">
        <label htmlFor={props.for}>{props.text}</label>
        <input
          type={props.type}
          placeholder={props.placeholder}
          id={props.for}
          onChange={props.onChange}
        />
      </div>
  );
}

export default Input;
