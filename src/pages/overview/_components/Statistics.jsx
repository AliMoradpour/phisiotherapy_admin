import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import CircularProgressBar from "./CircularProgressBar";
import DashedHr from "../../../UI/DashedHr";
import SelectInput from "../../../UI/SelectInput";
import {
  fetchAllDoctors,
  fetchSubscription,
} from "../../../redux/slices/adminSlice";
import {
  fetchAllPatients,
  fetchDeviceUsage,
} from "../../../redux/slices/doctorSlice";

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

const deviceUsageOptions = [
  {
    value: "today",
    label: "Today",
  },
  {
    value: "this_week",
    label: "This Week",
  },
  {
    value: "last_month",
    label: "Last Month",
  },
  {
    value: "this_year",
    label: "This Year",
  },
];

const validationSchema = yup.object({
  time: yup.string().oneOf(["week", "month", "year"]).optional(),
  selection: yup.string().oneOf(["week", "month", "year"]).optional(),
  deviceUsageTime: yup
    .string()
    .oneOf(["today", "this_week", "last_month", "this_year"])
    .optional(),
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
  const femalePercentage =
    total > 0 ? Math.round((femaleCount / total) * 100) : 0;

  return {
    maleCount,
    femaleCount,
    malePercentage,
    femalePercentage,
    total,
  };
};

const filterDataByTimeRange = (
  dataArray,
  timeRange,
  dateField = "created_at"
) => {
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

const formatMinutes = (minutes) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

// ====================== MAIN COMPONENT ======================
export default function Statistics() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  // Redux state
  const doctors = useSelector((state) => state.admin?.doctors || []);
  const patients = useSelector((state) => state.doctor?.patients || []);
  const subscriptions = useSelector((state) => state.admin?.subscription);
  const deviceUsage = useSelector((state) => state.doctor?.deviceUsage);

  // Local state
  const [doctorTimeRange, setDoctorTimeRange] = useState("week");
  const [patientTimeRange, setPatientTimeRange] = useState("week");
  const [deviceUsageTimeRange, setDeviceUsageTimeRange] = useState("this_week");
  const [hasInitialized, setHasInitialized] = useState(false);

  const { register, watch } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      time: "week",
      selection: "week",
      deviceUsageTime: "this_week",
    },
  });

  // Watch form values
  const watchedTime = watch("time");
  const watchedSelection = watch("selection");
  const watchedDeviceUsageTime = watch("deviceUsageTime");

  // Update time ranges when form values change
  useEffect(() => {
    if (watchedTime && watchedTime !== doctorTimeRange) {
      setDoctorTimeRange(watchedTime);
    }
  }, [watchedTime, doctorTimeRange]);

  useEffect(() => {
    if (watchedSelection && watchedSelection !== patientTimeRange) {
      setPatientTimeRange(watchedSelection);
    }
  }, [watchedSelection, patientTimeRange]);

  useEffect(() => {
    if (
      watchedDeviceUsageTime &&
      watchedDeviceUsageTime !== deviceUsageTimeRange
    ) {
      setDeviceUsageTimeRange(watchedDeviceUsageTime);
    }
  }, [watchedDeviceUsageTime, deviceUsageTimeRange]);

  // Fetch data on component mount - ONLY ONCE
  useEffect(() => {
    if (hasInitialized) return;

    if (role === "admin") {
      if (doctors.length === 0) {
        dispatch(fetchAllDoctors());
      }
      if (!subscriptions) {
        dispatch(fetchSubscription());
      }
    } else if (role === "doctor") {
      if (patients.length === 0) {
        dispatch(fetchAllPatients());
      }
      // Fetch device usage
      dispatch(fetchDeviceUsage());
    }

    setHasInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    const previousTimeRange =
      doctorTimeRange === "week"
        ? "month"
        : doctorTimeRange === "month"
        ? "year"
        : null;
    const previousDoctors = previousTimeRange
      ? filterDataByTimeRange(doctors, previousTimeRange)
      : doctors;

    const growth = calculateGrowth(
      filteredDoctors.length,
      previousDoctors.length
    );
    const genderStats = calculateGenderStats(doctors);

    return {
      total: doctors.length,
      growth,
      genderStats,
    };
  }, [role, doctors, doctorTimeRange]);

  // ====================== SUBSCRIPTION STATISTICS (ADMIN) ======================
  const subscriptionStats = useMemo(() => {
    if (role !== "admin") {
      return {
        totalCapacity: 0,
        usedCapacity: 0,
        remaining: 0,
        usagePercentage: 0,
        remainingPercentage: 0,
        status: "inactive",
        planName: "N/A",
      };
    }

    const subscriptionArray = Array.isArray(subscriptions)
      ? subscriptions
      : subscriptions
      ? [subscriptions]
      : [];

    if (subscriptionArray.length === 0) {
      return {
        totalCapacity: 0,
        usedCapacity: 0,
        remaining: 0,
        usagePercentage: 0,
        remainingPercentage: 0,
        status: "inactive",
        planName: "N/A",
      };
    }

    const activeSubscription =
      subscriptionArray.find((sub) => sub.status === "active") ||
      subscriptionArray[0];

    const totalCapacity = activeSubscription?.total_capacity_minutes || 0;
    const usedCapacity = activeSubscription?.used_capacity_minutes || 0;
    const remaining = activeSubscription?.remaining || 0;

    const usagePercentage =
      totalCapacity > 0 ? Math.round((usedCapacity / totalCapacity) * 100) : 0;
    const remainingPercentage =
      totalCapacity > 0 ? Math.round((remaining / totalCapacity) * 100) : 0;

    return {
      totalCapacity,
      usedCapacity,
      remaining,
      usagePercentage,
      remainingPercentage,
      status: activeSubscription?.status || "inactive",
      planName: activeSubscription?.plan_name || "N/A",
    };
  }, [role, subscriptions]);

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
    const previousTimeRange =
      patientTimeRange === "week"
        ? "month"
        : patientTimeRange === "month"
        ? "year"
        : null;
    const previousPatients = previousTimeRange
      ? filterDataByTimeRange(patients, previousTimeRange)
      : patients;

    const growth = calculateGrowth(
      filteredPatients.length,
      previousPatients.length
    );
    const genderStats = calculateGenderStats(patients);

    return {
      total: patients.length,
      growth,
      genderStats,
    };
  }, [role, patients, patientTimeRange]);

  // ====================== DEVICE USAGE STATISTICS (DOCTOR) ======================
  const deviceUsageStats = useMemo(() => {
    if (role !== "doctor" || !deviceUsage) {
      return {
        runs: 0,
        minutes: 0,
        label: "This Week",
        hasData: false,
      };
    }

    const timeRangeLabels = {
      today: "Today",
      this_week: "This Week",
      last_month: "Last Month",
      this_year: "This Year",
    };

    const selectedData = deviceUsage[deviceUsageTimeRange] || {
      runs: 0,
      minutes: 0,
    };

    return {
      runs: selectedData.runs || 0,
      minutes: selectedData.minutes || 0,
      label: timeRangeLabels[deviceUsageTimeRange],
      hasData: true,
    };
  }, [role, deviceUsage, deviceUsageTimeRange]);

  // ====================== RENDER ======================
  return (
    <div className="w-full">
      <div className="px-2">
        <h2 className="lg:text-xl font-bold mb-24">Overview</h2>

        {/* ADMIN VIEW */}
        {role === "admin" && (
          <div>
            {/* Doctor Statistics */}
            <div>
              <div className="flex flex-col">
                <p className="text-sm">Doctor Statistic</p>
                <SelectInput
                  label={"Time Zone Selection"}
                  name={"time"}
                  register={register}
                  options={selectOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>
              <p className="font-light text-[#165BAA]">
                <span className="text-xl">{doctorStats.total}</span> Doctor
                {doctorStats.total !== 1 ? "s" : ""}
              </p>
              <p className="text-gray-500 text-sm mb-4">
                {doctorStats.growth > 0 ? "+" : ""}
                {doctorStats.growth} Doctor
                {Math.abs(doctorStats.growth) !== 1 ? "s" : ""}{" "}
                {doctorStats.growth >= 0 ? "more" : "less"} than last{" "}
                {doctorTimeRange}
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
                    <span className="text-[#2B7FFF]">●</span> Male
                  </p>
                  <p>
                    <span className="text-[#F6339A]">●</span> Female
                  </p>
                </div>
              </div>
            </div>

            <DashedHr  className="my-4"/>

            {/* Subscription Usage Statistics */}
            <div>
              <div className="flex flex-col mb-4">
                <p className="text-sm font-semibold">Device Capacity Usage</p>
                <p className="text-xs text-gray-600 mt-1">
                  Plan:{" "}
                  <span className="font-medium">
                    {subscriptionStats.planName}
                  </span>
                </p>
              </div>

              {/* Capacity Info */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Total Capacity</p>
                  <p className="font-semibold text-[#165BAA]">
                    {formatMinutes(subscriptionStats.totalCapacity)}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Used</p>
                  <p className="font-semibold text-orange-500">
                    {formatMinutes(subscriptionStats.usedCapacity)}
                  </p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-600">Remaining</p>
                  <p className="font-semibold text-green-500">
                    {formatMinutes(subscriptionStats.remaining)}
                  </p>
                </div>
              </div>

              {/* Capacity Ring */}
              <div className="flex flex-col xl:flex-row items-end gap-4 mt-8">
                <div className="lg:w-32">
                  <CircularProgressBar
                    value1={subscriptionStats.remainingPercentage}
                    value2={subscriptionStats.usagePercentage}
                    color1="#22C55E"
                    color2="#F97316"
                    strokeWidth={15}
                  />
                </div>
                <div className="text-sm">
                  <p>
                    <span className="text-orange-500">●</span> Used{" "}
                  </p>
                  <p>
                    <span className="text-green-500">●</span> Remaining{" "}
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="mt-4 space-y-3">
                <p className="text-xs text-gray-500">Subscription status:</p>
                <div
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    subscriptionStats.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {subscriptionStats.status.toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DOCTOR VIEW */}
        {role === "doctor" && (
          <div className="space-y-8">
            {/* Patient Statistics */}
            <div>
              <div className="flex flex-col">
                <p className="text-sm">Patient Statistic</p>
                <SelectInput
                  label={"time"}
                  name={"selection"}
                  register={register}
                  options={selectOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>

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

            {/* Device Usage Statistics */}
            <div>
              <div className="flex flex-col">
                <p className="text-sm font-semibold">Device Usage</p>
                <SelectInput
                  label={"Time Period"}
                  name={"deviceUsageTime"}
                  register={register}
                  options={deviceUsageOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>

              {deviceUsageStats.hasData ? (
                <div className="mt-6 space-y-4">
                  {/* Usage Summary */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
                    <p className="text-xs text-gray-600 mb-2">
                      {deviceUsageStats.label}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-2xl font-bold text-[#165BAA]">
                          {deviceUsageStats.runs}
                        </p>
                        <p className="text-xs text-gray-600">Total Runs</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-[#165BAA]">
                          {formatMinutes(deviceUsageStats.minutes)}
                        </p>
                        <p className="text-xs text-gray-600">Total Time</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 bg-gray-50 rounded-lg p-6 text-center">
                  <p className="text-sm text-gray-500">
                    Loading device usage data...
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
