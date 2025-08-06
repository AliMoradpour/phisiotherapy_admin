import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import Statistics from "./components/Statistics";
import Header from "../../components/Header";

export default function Overview() {
  return (
    <div className="grid grid-cols-5">
      <Statistics />
      
      <div className="col-span-4 pt-8">
        <h2 className="text-xl font-semibold">Subscription</h2>
        <p className="text-sm text-gray-600">
          420 hours left, <strong>20</strong> days left
        </p>

        <div className="flex gap-6">
          {/* Used Device */}
          <div className="w-32 h-32">
            <CircularProgressbar
              value={55}
              text={`55%`}
              styles={buildStyles({
                textColor: "#FBBF24",
                pathColor: "#FBBF24",
                trailColor: "#FDE68A",
              })}
            />
            <p className="text-center mt-2 text-yellow-600 font-semibold">Used Device</p>
          </div>

          {/* Patient Left */}
          <div className="w-32 h-32">
            <CircularProgressbar
              value={25}
              text={`25%`}
              styles={buildStyles({
                textColor: "#EF4444",
                pathColor: "#EF4444",
                trailColor: "#FCA5A5",
              })}
            />
            <p className="text-center mt-2 text-red-600 font-semibold">Patient Left</p>
          </div>

          {/* Hours Left */}
          <div className="w-32 h-32">
            <CircularProgressbar
              value={75}
              text={`75%`}
              styles={buildStyles({
                textColor: "#10B981",
                pathColor: "#10B981",
                trailColor: "#A7F3D0",
              })}
            />
            <p className="text-center mt-2 text-green-600 font-semibold">Hours Left</p>
          </div>
        </div>
      </div>
    </div>
  );
}
