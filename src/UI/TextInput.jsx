export default function TextInput({name, value, onChange}) {
  return (
    <div className="relative border p-1.5 max-w-md rounded-lg">
        <span className="absolute -top-2 left-3 bg-white px-1 text-xs">{name}</span>
        <input type="text"  className="w-full h-full border-none outline-none text-sm"/>
    </div>
  )
}
