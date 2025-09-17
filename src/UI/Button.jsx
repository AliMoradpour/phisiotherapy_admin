const btnType = {
  primary: "bg-black text-white",
  outline: "border border-black text-black",
  subscription: "bg-[#323232] text-white font-bold text-xl",
};

export default function Button({ children, type = "button", varient, onClick, className, ...rest }) {
  return (
    <button
      type={type}
      className={`px-4 py-2 text-sm rounded-lg cursor-pointer ${btnType[varient]} ${className} hover:opacity-80 duration-150 disabled:opacity-60 disabled:cursor-no-drop`}
      {...rest}
      onClick={onClick}>
      {children}
    </button>
  );
}
