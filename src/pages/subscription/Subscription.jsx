import { useState } from "react";

export default function Subscription() {
  const [customeSub, setCustomeSub] = useState(false);
  return (
    <section className="w-full flex flex-col items-center">
      <h1 className="text-4xl font-bold">Choose Your Plan</h1>
      <div className="bg-gray-300 py-1 px-1.5 shadow-[inset_0_4px_8px_0_rgb(0,0,0,0.2)] rounded-full text-black text-sm space-x-3 my-4">
        <button
          type="button"
          onClick={() => setCustomeSub(false)}
          className={`p-1 cursor-pointer ${
            customeSub ? "text-gray-400 font-light" : "bg-white p-1.5 rounded-full font-medium"
          }`}>
          Suggestion
        </button>
        <button
          type="button"
          onClick={() => setCustomeSub(true)}
          className={`p-1 cursor-pointer ${
            customeSub ? "bg-white p-1.5 rounded-full font-medium" : "text-gray-400 font-light"
          }`}>
          Customeize
        </button>
      </div>

      
    </section>
  );
}
