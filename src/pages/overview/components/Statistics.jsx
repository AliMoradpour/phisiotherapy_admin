// import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import { useState } from "react";
import Select from "../../../UI/Select";

const selectOptions = [
  {
    value: "week",
    name: "Last Week",
  },
  {
    value: "month",
    name: "Last Month",
  },
  {
    value: "year",
    name: "Last Year",
  },
];

export default function Statistics() {
  const [timeRange, setTimeRange] = useState(selectOptions[0].value);
  

  const percentage = 60;
  return (
    <div className="col-span-1 bg-[#EFEFEF] h-screen py-10 px-4">
      <h2 className="text-xl font-bold mb-24">Overview</h2>

      <div className="flex justify-between">
        <p>Doctor Statistic</p>
        <Select
          value={timeRange}
          setValue={setTimeRange}
          options={selectOptions}
          className={"font-light text-xs"}
        />
      </div>
      <p className="font-light text-[#165BAA]">
        <span className="text-xl">80</span> Doctor
      </p>
      <p className="text-gray-500 text-sm mb-4">10 Doctor more than last week</p>

      {/* Gender Ring */}
      <div className="relative w-32 h-32 mx-auto">
        <svg viewBox="0 0 36 36" className="w-full h-full">
          <path
            className="text-pink-500"
            strokeDasharray="65, 35"
            d="M18 2.0845
                 a 15.9155 15.9155 0 0 1 0 31.831
                 a 15.9155 15.9155 0 0 1 0 -31.831"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <path
            className="text-blue-500"
            strokeDasharray="35, 65"
            d="M18 2.0845
                 a 15.9155 15.9155 0 0 1 0 31.831
                 a 15.9155 15.9155 0 0 1 0 -31.831"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeDashoffset="-65"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-sm">
          <p>
            <span className="text-blue-500">●</span> Male
          </p>
          <p>
            <span className="text-pink-500">●</span> Female
          </p>
        </div>
      </div>
    </div>
  );
}
