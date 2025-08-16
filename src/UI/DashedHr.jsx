export default function DashedHr({ className }) {
  return (
    <div
      className={`w-full border-t opacity-15 border-dashed ${className}`}
      style={{
        borderStyle: "dashed",
        borderImage:
          "repeating-linear-gradient(to right, currentColor 0, currentColor 14px, transparent 14px, transparent 20px) 5",
      }}
    />
  );
}
