export default function Textarea({ label, name, register, error, ...rest }) {
  return (
    <div className="relative h-full ml-auto">
      <div className={`relative border p-1.5 w-60 min-h-40 rounded-lg ${error ? "border-red-500" : "border-black"}`}>
        <label htmlFor={name} className="absolute -top-2 left-3 bg-white px-1 text-xs">
          {label}
        </label>
        <textarea
          id={name}
          placeholder={`Enter ${label?.toLowerCase()}`}
          {...register(name)}
          className="w-full h-full rounded text-xs resize-none border-none outline-none"
          {...rest}
        />
      </div>
      {error && <span className="text-red-500 text-xs mt-1 block">&#x2022; {error.message}</span>}
    </div>
  );
}