import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearTreatmentTimer } from '../../store/slices/casesSlice';
import { Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

export default function ProcessTimer() {
  const dispatch = useDispatch();
  const treatmentTimerEnd = useSelector((state) => state.cases.treatmentTimerEnd);
  const [remainingTime, setRemainingTime] = useState(null);

  useEffect(() => {
    if (!treatmentTimerEnd) {
      setRemainingTime(null);
      return;
    }

    const calculateRemainingTime = () => {
      const now = Date.now();
      const difference = treatmentTimerEnd - now;

      if (difference <= 0) {
        dispatch(clearTreatmentTimer());
        toast.info('زمان درمان به پایان رسید.');
        return 0;
      }
      return difference;
    };

    setRemainingTime(calculateRemainingTime());
    
    const interval = setInterval(() => {
      const newRemainingTime = calculateRemainingTime();
      setRemainingTime(newRemainingTime);
      if (newRemainingTime === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [treatmentTimerEnd, dispatch]);

  if (remainingTime === null || remainingTime <= 0) {
    return null;
  }

  const totalDuration = 30 * 60 * 1000;
  const elapsed = totalDuration - remainingTime;
  const progressPercentage = (elapsed / totalDuration) * 100;

  const minutes = Math.floor(remainingTime / (60 * 1000));
  const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
  const displayTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="fixed bottom-4 right-4 z-40 p-4 bg-teal-600 text-white rounded-xl shadow-lg w-full max-w-xs transition-all duration-300 transform hover:scale-[1.02]">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <p className="font-semibold text-lg">درمان فعال</p>
        </div>
        <button 
          onClick={() => { 
            dispatch(clearTreatmentTimer()); 
            toast.warning('درمان کنسل شد.');
          }}
          className="text-white/80 hover:text-white transition-colors text-sm underline">
          توقف
        </button>
      </div>
      
      <div className="mt-2 text-center">
        <p className="text-4xl font-extrabold">{displayTime}</p>
        <p className="text-sm mt-1">زمان باقی مانده (30 دقیقه)</p>
      </div>

      <div className="mt-3 w-full bg-white/30 rounded-full h-2">
        <div
          className="bg-white h-2 rounded-full transition-all duration-1000 ease-linear"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
    </div>
  );
}
