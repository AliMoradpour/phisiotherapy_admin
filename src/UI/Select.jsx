
import { ChevronDownIcon } from "@heroicons/react/16/solid";

export default function Select({ options , className, value , setValue }) {

  const handleChange = (e) => {
    setValue(e.target.value);
    console.log("Time range is :", e.target.value);
  };

  return (
    <>
      <div className="flex items-center">
        <select name="timeZone" aria-label="Time Zone" className={`block appearance-none outline-none px-3 ${className}`} value={value} onChange={handleChange}>
          {options.map((op, index) => (
            <option key={index} value={op.value} className="border-none outline-none rounded-lg">
              {op.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="group pointer-events-none size-3" aria-hidden="true" />
      </div>
    </>
  );
}
