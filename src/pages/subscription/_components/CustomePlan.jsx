import { useState } from 'react';
import Button from "../../../UI/Button";

export default function CustomePlan() {
  const [sessions, setSessions] = useState('');

  const handleSessionChange = (e) => {
    const value = e.target.value;
    // Only allow positive integers
    if (value === '' || (/^\d+$/.test(value) && parseInt(value) >= 0)) {
      setSessions(value);
    }
  };

  const sessionCount = parseInt(sessions) || 0;
  const totalMinutes = sessionCount * 30;
  const totalHours = totalMinutes / 60;
  const totalCost = sessionCount * 750000;

  const getTimeDisplay = () => {
    if (sessionCount === 0) return '';
    if (totalHours === 1) {
      return 'Equivalent to 1 hour';
    } else if (totalHours < 1) {
      return `Equivalent to ${totalMinutes} minutes`;
    } else {
      return `Equivalent to ${totalHours} hours`;
    }
  };

  return (
    <div className="bg-black text-white rounded-xl p-18 my-4 animate-fadeIn">
      <h3 className="font-semibold text-lg animate-slideDown">Customize Your Plan</h3>
      <div className="flex justify-center items-center mt-12">
        <div className="border-l pl-10 border-dashed relative">
          <div className="absolute -left-1.5 bottom-0 w-3 h-3 bg-white rounded-full animate-pulse"></div>
          
          {/* Session */}
          <div className="flex flex-col mb-5 animate-slideUp [animation-delay:0.1s] [animation-fill-mode:both]">
            <label htmlFor="sessions" className="text-sm mb-1">
              <strong>Session :</strong>
            </label>
            <input
              type="text"
              id="sessions"
              value={sessions}
              onChange={handleSessionChange}
              className="rounded-xl border-none outline-none bg-white text-black px-2 h-9 transition-all duration-200"
            />
            {sessionCount > 0 && (
              <p className="text-xs text-gray-300 mt-1">{getTimeDisplay()}</p>
            )}
          </div>


          <div className="flex items-center gap-4 animate-slideUp [animation-delay:0.4s] [animation-fill-mode:both]">
            <p className="text-xs font-light">Final Price: </p>
            <h5 className="font-bold text-2xl">{totalCost.toLocaleString()}$</h5>
          </div>
        </div>
      </div>
      <Button
        varient="subscription"
        className="w-full mt-16 transition-all duration-200 hover:scale-105 active:scale-95 animate-slideUp [animation-delay:0.5s] [animation-fill-mode:both]">
        Buy Now
      </Button>
    </div>
  );
}