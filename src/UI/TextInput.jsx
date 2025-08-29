export default function TextInput({ label, name, type = "text", register, error, ...rest }) {
  return (
    <div className={`relative w-full`}>
      <div className={`relative border p-1.5 max-w-md rounded-lg ${error ? "border-red-500" : "border-black"}`}>
        <label htmlFor={name} className="absolute -top-2 left-3 bg-white px-1 text-xs">
          {label}
        </label>
        <input
          id={name}
          type={type}
          placeholder={`Enter ${label?.toLowerCase()}`}
          {...register(name)}
          className="w-full h-full border-none outline-none text-sm pr-8"
          {...rest}
        />
      </div>
      {error && <span className="text-red-500 text-xs mt-1 block">&#x2022; {error.message}</span>}
    </div>
  );
}
