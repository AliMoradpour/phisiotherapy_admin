export default function TextInput({ 
  label, 
  error, 
  className,
  value,
  ...rest 
}) {


  return (
    <div className={`relative ${className}`}>
      <div className='relative border p-1.5 max-w-md rounded-lg'>
        <span className='absolute -top-2 left-3 bg-white px-1 text-xs'>
          {label}
        </span>
        <input 
          type="text" 
          className="w-full h-full border-none outline-none text-sm pr-8"
          placeholder={`Enter ${label?.toLowerCase()}`}
          {...rest}
        />
      </div>
      {error && (
        <span className="text-red-500 text-xs mt-1 block">
          &#x2022; {error.message}
        </span>
      )}
    </div>
  );
}