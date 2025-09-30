import Select from "react-select";

function DropDown(props) {
  const options = props.options;

  return (
    <Select
      isMulti={props.isMulti}
      name="grades"
      options={options}
      className="grade-select"
      classNamePrefix="select"
      placeholder={props.placeholder}
      value={props.value}
      onChange={props.onChange}
      id={props.id}
    />
  );
}

export default DropDown;
