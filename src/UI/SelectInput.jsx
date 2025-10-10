export default function SelectInput({ label, name, options = [], register, error, ...rest }) {
  return (
    <>
      <div className={`relative p-1.5 max-w-md rounded-lg outline-none ${error ? "border-red-500" : "border-black"}`}>
        <select
          id={name}
          {...register(name)}
          className="w-full h-full bg-transparent border-none outline-none text-sm pr-8 cursor-pointer "
          {...rest}>
          <option value="">Select {label}</option>
          {options.map((opt, i) =>
            typeof opt === "string" ? (
              <option key={i} value={opt}>
                {opt}
              </option>
            ) : (
              <option key={i} value={opt.value}>
                {opt.label}
              </option>
            )
          )}
        </select>
      </div>
      {error && <span className="text-red-500 text-xs mt-1 block">&#x2022; {error.message}</span>}
    </>
  );
}
