export default function Select({ options, className, value, setValue }) {
  const handleChange = (e) => {
    setValue(e.target.value);
    console.log("Time range is :", e.target.value);
  };

  return (
    <>
      <div className="flex items-center ">
        <select
          name="timeZone"
          aria-label="Time Zone"
          className={`block appearance-none outline-none cursor-pointer px-3 ${className}`}
          value={value}
          onChange={handleChange}>
          {options.map((op, index) => (
            <option key={index} value={op.value} className="border-none outline-none rounded-lg">
              {op.name}
            </option>
          ))}
        </select>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="group pointer-events-none size-3"
          aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </>
  );
}
