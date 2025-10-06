import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import CircularProgressBar from "./CircularProgressBar";
import DashedHr from "../../../UI/DashedHr";
import SelectInput from "../../../UI/SelectInput";
import { fetchAllDoctors } from "../../../redux/slices/adminSlice";
import { fetchAllPatients } from "../../../redux/slices/doctorSlice";

// ====================== CONSTANTS ======================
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

const validationSchema = yup.object({
  time: yup.string().oneOf(["week", "month", "year"]).optional(),
  selection: yup.string().oneOf(["week", "month", "year"]).optional(),
  timezone: yup.string().oneOf(["week", "month", "year"]).optional(),
});

// ====================== HELPER FUNCTIONS ======================
const calculateGenderStats = (dataArray, genderField = "gender") => {
  if (!dataArray || dataArray.length === 0) {
    return {
      maleCount: 0,
      femaleCount: 0,
      malePercentage: 0,
      femalePercentage: 0,
      total: 0,
    };
  }

  const maleCount = dataArray.filter((item) => {
    const gender = item[genderField]?.toLowerCase();
    return gender === "male" || gender === "m";
  }).length;

  const femaleCount = dataArray.filter((item) => {
    const gender = item[genderField]?.toLowerCase();
    return gender === "female" || gender === "f";
  }).length;

  const total = dataArray.length;
  const malePercentage = total > 0 ? Math.round((maleCount / total) * 100) : 0;
  const femalePercentage = total > 0 ? Math.round((femaleCount / total) * 100) : 0;

  return {
    maleCount,
    femaleCount,
    malePercentage,
    femalePercentage,
    total,
  };
};

const filterDataByTimeRange = (dataArray, timeRange, dateField = "created_at") => {
  if (!dataArray || dataArray.length === 0) return [];

  const now = new Date();
  let startDate;

  switch (timeRange) {
    case "week":
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "month":
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case "year":
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      return dataArray;
  }

  return dataArray.filter((item) => {
    const itemDate = new Date(item[dateField]);
    return itemDate >= startDate && itemDate <= now;
  });
};

const calculateGrowth = (current, previous) => {
  if (previous === 0) return current;
  return Math.round(((current - previous) / previous) * 100);
};

// ====================== MAIN COMPONENT ======================
export default function Statistics() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  // Redux state
  const doctors = useSelector((state) => state.admin?.doctors || []);
  const patients = useSelector((state) => state.doctor?.patients || []);
  const appointments = useSelector((state) => state.doctor?.appointments || []);

  // Local state
  const [doctorTimeRange, setDoctorTimeRange] = useState("week");
  const [patientTimeRange, setPatientTimeRange] = useState("week");
  const [canceledTimeRange, setCanceledTimeRange] = useState("week");

  const { register, watch } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      time: "week",
      selection: "week",
      timezone: "week",
    },
  });

  // Watch form values
  const watchedTime = watch("time");
  const watchedSelection = watch("selection");
  const watchedTimezone = watch("timezone");

  // Update time ranges when form values change
  useEffect(() => {
    if (watchedTime) setDoctorTimeRange(watchedTime);
  }, [watchedTime]);

  useEffect(() => {
    if (watchedSelection) setPatientTimeRange(watchedSelection);
  }, [watchedSelection]);

  useEffect(() => {
    if (watchedTimezone) setCanceledTimeRange(watchedTimezone);
  }, [watchedTimezone]);

  // Fetch data on component mount
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
    } else if (role === "doctor") {
      dispatch(fetchAllPatients());
    }
  }, [dispatch, role]);

  // ====================== ADMIN STATISTICS ======================
  const doctorStats = useMemo(() => {
    if (role !== "admin" || !doctors.length) {
      return {
        total: 0,
        growth: 0,
        genderStats: calculateGenderStats([]),
      };
    }

    const filteredDoctors = filterDataByTimeRange(doctors, doctorTimeRange);
    const previousTimeRange = doctorTimeRange === "week" ? "month" : doctorTimeRange === "month" ? "year" : null;
    const previousDoctors = previousTimeRange ? filterDataByTimeRange(doctors, previousTimeRange) : doctors;

    const growth = calculateGrowth(filteredDoctors.length, previousDoctors.length);
    const genderStats = calculateGenderStats(doctors);

    return {
      total: doctors.length,
      growth,
      genderStats,
    };
  }, [role, doctors, doctorTimeRange]);

  // ====================== DOCTOR STATISTICS ======================
  const patientStats = useMemo(() => {
    if (role !== "doctor" || !patients.length) {
      return {
        total: 0,
        growth: 0,
        genderStats: calculateGenderStats([]),
      };
    }

    const filteredPatients = filterDataByTimeRange(patients, patientTimeRange);
    const previousTimeRange = patientTimeRange === "week" ? "month" : patientTimeRange === "month" ? "year" : null;
    const previousPatients = previousTimeRange ? filterDataByTimeRange(patients, previousTimeRange) : patients;

    const growth = calculateGrowth(filteredPatients.length, previousPatients.length);
    const genderStats = calculateGenderStats(patients);

    return {
      total: patients.length,
      growth,
      genderStats,
    };
  }, [role, patients, patientTimeRange]);

  // ====================== RENDER ======================
  return (
    <div className="w-full">
      <div className="px-2">
        <h2 className="lg:text-xl font-bold mb-24">Overview</h2>

        {/* ADMIN VIEW */}
        {role === "admin" && (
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
              <span className="text-xl">{doctorStats.total}</span> Doctor{doctorStats.total !== 1 ? "s" : ""}
            </p>
            <p className="text-gray-500 text-sm mb-4">
              {doctorStats.growth > 0 ? "+" : ""}
              {doctorStats.growth} Doctor{Math.abs(doctorStats.growth) !== 1 ? "s" : ""}{" "}
              {doctorStats.growth >= 0 ? "more" : "less"} than last {doctorTimeRange}
            </p>

            {/* Gender Ring */}
            <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
              <div className="lg:w-32">
                <CircularProgressBar
                  value1={doctorStats.genderStats.malePercentage}
                  value2={doctorStats.genderStats.femalePercentage}
                  color1="#2B7FFF"
                  color2="#F6339A"
                  strokeWidth={15}
                />
              </div>
              <div className="text-sm">
                <p>
                  <span className="text-[#2B7FFF]">●</span> Male ({doctorStats.genderStats.malePercentage}% -{" "}
                  {doctorStats.genderStats.maleCount})
                </p>
                <p>
                  <span className="text-[#F6339A]">●</span> Female ({doctorStats.genderStats.femalePercentage}% -{" "}
                  {doctorStats.genderStats.femaleCount})
                </p>
              </div>
            </div>
          </div>
        )}

        {/* DOCTOR VIEW */}
        {role === "doctor" && (
          <div className="space-y-8">
            {/* Patient Statistics */}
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
                <span className="text-xl">{patientStats.total}</span> Patient{patientStats.total !== 1 ? "s" : ""}
              </p>
              <p className="text-gray-500 text-sm mb-4">
                {patientStats.growth > 0 ? "+" : ""}
                {patientStats.growth} Patient{Math.abs(patientStats.growth) !== 1 ? "s" : ""}{" "}
                {patientStats.growth >= 0 ? "more" : "less"} than last {patientTimeRange}
              </p>

              {/* Gender Ring */}
              <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
                <div className="lg:w-32">
                  <CircularProgressBar
                    value1={patientStats.genderStats.malePercentage}
                    value2={patientStats.genderStats.femalePercentage}
                    color1="#2B7FFF"
                    color2="#F6339A"
                    strokeWidth={15}
                  />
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
          </div>
        )}
      </div>
    </div>
  );
}
