const btnType = {
  primary: "bg-black text-white",
  outline: "border border-black text-black",
};

export default function Button({ children, varient,onClick,  ...rest }) {
  return (
    <button type="button" className={`px-4 py-2 text-sm rounded-lg cursor-pointer ${btnType[varient]}`} {...rest} onClick={onClick}>
      {children}
    </button>
  );
}
