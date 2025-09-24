import CircularProgressBar from "./CircularProgressBar";
import { useSelector } from "react-redux";
import DashedHr from "../../../UI/DashedHr";
import SelectInput from "../../../UI/SelectInput";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

const selectOptions = [
  {
    value: "week",
    label: "Last Week",
  },
  {
    value: "month",
    label: "Last Month",
  },
  {
    value: "year",
    label: "Last Year",
  },
];

export default function Statistics() {
  const { role } = useSelector((state) => state.auth);

  const { register } = useForm({
    resolver: yupResolver,
  });

  return (
    <div className=" w-full">
      <div className="px-2">
        <h2 className="lg:text-xl font-bold mb-24">Overview</h2>

        {role == "admin" && (
          <div>
            <div className="flex flex-col xl:flex-row justify-between">
              <p className="text-sm lg:text-base">Doctor Statistic</p>
              <SelectInput
                label={"Time Zone Selection"}
                name={"time"}
                register={register}
                options={selectOptions}
                className="font-light text-xs lg:text-sm my-1"
              />
            </div>
            <p className="font-light text-[#165BAA]">
              <span className="text-xl">80</span> Doctor
            </p>
            <p className="text-gray-500 text-sm mb-4">10 Doctor more than last week</p>

            {/* Gender Ring */}
            <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
              <div className="lg:w-32">
                <CircularProgressBar value1={30} value2={70} color1="#2B7FFF" color2="#F6339A" strokeWidth={15} />
              </div>
              <div className="text-sm">
                <p>
                  <span className="text-[#2B7FFF]">●</span> Male
                </p>
                <p>
                  <span className="text-[#F6339A]">●</span> Female
                </p>
              </div>
            </div>
          </div>
        )}
        {role == "doctor" && (
          <div className="space-y-8">
            <div>
              <div className="flex flex-col xl:flex-row justify-between">
                <p className="text-sm lg:text-base">Patient Statistic</p>
                <SelectInput
                  label={"time"}
                  name={"selection"}
                  register={register}
                  options={selectOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>
              <p className="font-light text-[#165BAA]">
                <span className="text-xl">80</span> Patient
              </p>
              <p className="text-gray-500 text-sm mb-4">10 Patient more than last week</p>

              {/* Gender Ring */}
              <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
                <div className="lg:w-32">
                  <CircularProgressBar value1={30} value2={70} color1="#2B7FFF" color2="#F6339A" strokeWidth={15} />
                </div>
                <div className="text-sm">
                  <p>
                    <span className="text-[#2B7FFF]">●</span> Male
                  </p>
                  <p>
                    <span className="text-[#F6339A]">●</span> Female
                  </p>
                </div>
              </div>
            </div>
            <DashedHr />
            <div>
              <div className="flex flex-col xl:flex-row justify-between">
                <p className="text-sm lg:text-base">Canceled Statistic</p>
                <SelectInput
                  label={"timezone"}
                  name={"timezone"}
                  register={register}
                  options={selectOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>
              <p className="font-light text-[#165BAA]">
                <span className="text-xl">80</span> Canceled
              </p>
              <p className="text-gray-500 text-sm mb-4">10 Canceled more than last week</p>

              {/* Gender Ring */}
              <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
                <div className="lg:w-32">
                  <CircularProgressBar value1={70} value2={30} color1="#121212" color2="#FF0000" strokeWidth={15} />
                </div>
                <div className="text-sm">
                  <p>
                    <span className="text-[#121212]">●</span> Male
                  </p>
                  <p>
                    <span className="text-[#FF0000]">●</span> Female
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
