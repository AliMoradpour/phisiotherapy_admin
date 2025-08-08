export default function Textarea({ name, value, onChange }) {
  return (
    <div className="relative border p-1.5 w-60 min-h-40 rounded-lg">
      <span className="absolute -top-2 left-3 bg-white px-1 text-xs">{name}</span>
      <textarea className="w-full h-full rounded text-xs resize-none border-none outline-none"></textarea>
    </div>
  );
}
