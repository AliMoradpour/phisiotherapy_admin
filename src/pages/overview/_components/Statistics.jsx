import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import CircularProgressBar from "./CircularProgressBar";
import DashedHr from "../../../UI/DashedHr";
import SelectInput from "../../../UI/SelectInput";
import LoadingSpinner from "../../../UI/LoadingSpinner";
import SkeletonLoader from "../../../UI/SkeletonLoader";
import {
  fetchAllDoctors,
  fetchSubscription,
  fetchAllDevices,
} from "../../../redux/slices/adminSlice";
import {
  fetchAllPatients,
  fetchDeviceUsage,
} from "../../../redux/slices/doctorSlice";
import {
  ChartPie,
  MonitorCloudIcon,
  ScanHeartIcon,
  SquareActivityIcon,
} from "lucide-react";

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

// ====================== DOCTOR USAGE BAR CHART COMPONENT ======================
const DoctorUsageBarChart = ({ doctors, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg p-3 lg:p-4">
        <SkeletonLoader variant="rectangle" count={1} className="h-64" />
      </div>
    );
  }

  if (!doctors || doctors.length === 0) {
    return (
      <div className="flex items-center justify-center h-20 bg-white rounded-lg border border-secondary">
        <div className="text-center">
          <p className="text-sm text-black">No doctors data available</p>
          <p className="text-xs text-black opacity-60 mt-1">
            Doctors will appear here once added
          </p>
        </div>
      </div>
    );
  }

  // Calculate max value for scaling
  const maxMinutes = Math.max(
    ...doctors.map((d) => d.allocated_minutes || 0),
    1
  );

  // Show only first 8 doctors
  const displayDoctors = doctors.slice(0, 8);

  return (
    <div className="relative bg-white rounded-lg p-3 lg:p-4 xl:p-5">
      {/* Chart*/}
      <div className="flex items-end justify-between gap-2 lg:gap-3 xl:gap-4 h-32 lg:h-40 xl:h-48 mb-4">
        {displayDoctors.map((doctor, index) => {
          const allocatedMinutes = doctor.allocated_minutes || 0;
          const usedMinutes = doctor.used_minutes || 0;

          const totalHeight =
            allocatedMinutes > 0 ? (allocatedMinutes / maxMinutes) * 100 : 5;

          const usedHeightPercent =
            allocatedMinutes > 0 ? (usedMinutes / allocatedMinutes) * 100 : 0;

          return (
            <div
              key={doctor.doctor_id || index}
              className="flex-1 flex flex-col items-center gap-1.5 lg:gap-2"
            >
              {/* Bar Container */}
              <div
                className="w-full flex flex-col-reverse justify-start relative"
                style={{ height: "100px" }}
              >
                <div
                  className="w-full rounded-t-lg shadow-md relative overflow-hidden"
                  style={{
                    height: `${Math.max(totalHeight, 10)}%`,
                    minHeight: "20px",
                  }}
                >
                  {/* Used portion (bottom) */}
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-primary"
                    style={{ height: `${usedHeightPercent}%` }}
                  />

                  {/* Remaining portion (top) */}
                  <div
                    className="absolute top-0 left-0 right-0 bg-secondary rounded-t-lg"
                    style={{ height: `${100 - usedHeightPercent}%` }}
                  />
                </div>
              </div>

              {/* Doctor Info - Responsive text */}
              <div className="text-center w-full">
                <div
                  className="text-[9px] lg:text-[10px] xl:text-xs font-semibold text-black truncate"
                  title={`${doctor.name} ${doctor.lastname}`}
                >
                  {doctor.name}
                </div>
                <div className="text-[8px] lg:text-[9px] xl:text-[10px] text-black opacity-70 truncate">
                  {doctor.lastname}
                </div>
                <div className="text-[9px] lg:text-[10px] xl:text-xs text-primary mt-0.5 lg:mt-1">
                  {formatMinutes(usedMinutes)} /{" "}
                  {formatMinutes(allocatedMinutes)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 lg:gap-6 text-[10px] lg:text-xs border-t border-primary pt-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 lg:w-4 lg:h-4 bg-primary rounded"></div>
          <span className="text-black">Used</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 lg:w-4 lg:h-4 bg-secondary rounded"></div>
          <span className="text-black">Remaining</span>
        </div>
      </div>

      {/* Show count if more than 8 */}
      {doctors.length > 8 && (
        <div className="text-[10px] lg:text-xs text-black opacity-60 text-center mt-2">
          Showing top 8 of {doctors.length} doctors
        </div>
      )}
    </div>
  );
};

// ====================== MAIN COMPONENT ======================
export default function Statistics() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  // Redux state
  const doctors = useSelector((state) => state.admin?.doctors || []);
  const devices = useSelector((state) => state.admin?.devices || []);
  const patients = useSelector((state) => state.doctor?.patients || []);
  const subscriptions = useSelector((state) => state.admin?.subscription);
  const deviceUsage = useSelector((state) => state.doctor?.deviceUsage);

  // Loading states
  const adminLoading = useSelector((state) => state.admin?.isLoading);
  const doctorLoading = useSelector((state) => state.doctor?.isLoading);

  // Local state
  const [doctorTimeRange, setDoctorTimeRange] = useState("week");
  const [patientTimeRange, setPatientTimeRange] = useState("week");
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const { register, watch } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      time: "week",
      selection: "week",
    },
  });

  // Watch form values
  const watchedTime = watch("time");
  const watchedSelection = watch("selection");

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

  // Fetch data on component mount - ONLY ONCE
  useEffect(() => {
    if (hasInitialized) return;

    const fetchData = async () => {
      if (role === "admin") {
        if (doctors.length === 0) {
          await dispatch(fetchAllDoctors());
        }
        if (!subscriptions) {
          await dispatch(fetchSubscription());
        }
        if (devices.length === 0) {
          await dispatch(fetchAllDevices());
        }
      } else if (role === "doctor") {
        if (patients.length === 0) {
          await dispatch(fetchAllPatients());
        }
        await dispatch(fetchDeviceUsage());
      }

      setIsInitialLoad(false);
      setHasInitialized(true);
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ====================== ADMIN STATISTICS ======================
  const doctorStats = useMemo(() => {
    if (role !== "admin" || !doctors.length) {
      return {
        total: 0,
        totalAllocated: 0,
        totalUsed: 0,
        averageUsage: 0,
        doctors: [],
      };
    }

    const totalAllocated = doctors.reduce(
      (sum, doc) => sum + (doc.allocated_minutes || 0),
      0
    );
    const totalUsed = doctors.reduce(
      (sum, doc) => sum + (doc.used_minutes || 0),
      0
    );
    const averageUsage =
      totalAllocated > 0 ? Math.round((totalUsed / totalAllocated) * 100) : 0;

    // Sort doctors by usage percentage (highest first)
    const sortedDoctors = [...doctors].sort((a, b) => {
      const usageA =
        a.allocated_minutes > 0 ? a.used_minutes / a.allocated_minutes : 0;
      const usageB =
        b.allocated_minutes > 0 ? b.used_minutes / b.allocated_minutes : 0;
      return usageB - usageA;
    });

    return {
      total: doctors.length,
      totalAllocated,
      totalUsed,
      averageUsage,
      doctors: sortedDoctors,
    };
  }, [role, doctors]);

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

  // ====================== DEVICE USAGE STATISTICS (DOCTOR) - TODAY ONLY ======================
  const todayUsageStats = useMemo(() => {
    if (role !== "doctor" || !deviceUsage) {
      return {
        runs: 0,
        minutes: 0,
        hasData: false,
      };
    }

    const todayData = deviceUsage.today || { runs: 0, minutes: 0 };

    return {
      runs: todayData.runs || 0,
      minutes: todayData.minutes || 0,
      hasData: true,
    };
  }, [role, deviceUsage]);

  // ====================== LOADING STATES ======================
  // Initial loading - show skeleton
  if (isInitialLoad && (adminLoading || doctorLoading)) {
    return (
      <div className="w-full">
        <div className="px-2">
          <SkeletonLoader variant="text" count={1} className="w-48 h-8 mb-4" />
          <div className="grid grid-cols-2 gap-3 mb-6">
            <SkeletonLoader variant="card" count={4} />
          </div>
          <SkeletonLoader variant="rectangle" count={1} className="h-64" />
        </div>
      </div>
    );
  }

  // ====================== RENDER ======================
  return (
    <div className="w-full relative">
      {/* Overlay Loading Spinner for Updates */}
      {!isInitialLoad && (adminLoading || doctorLoading) && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
          <LoadingSpinner
            variant="ring"
            size="lg"
            color="primary"
            text="Updating..."
          />
        </div>
      )}

      <div className="px-2">
        <h2 className="lg:text-xl font-bold mb-2 text-black">Overview</h2>

        {/* ADMIN VIEW */}
        {role === "admin" && (
          <div>
            {/* Statistics Cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* Total Devices */}
              <div className="bg-white rounded-lg p-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-black opacity-70 mb-1">
                      Total Devices
                    </p>
                    <p className="text-2xl font-bold text-black">
                      {devices.length}
                    </p>
                  </div>
                  <SquareActivityIcon className="opacity-40" />
                </div>
              </div>

              {/* Total Online Devices */}
              <div className="bg-white rounded-lg p-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-black opacity-70 mb-1">
                      Online Devices
                    </p>
                    <p className="text-2xl font-bold text-black">
                      {devices.filter((d) => d.is_online).length}
                    </p>
                  </div>
                  <MonitorCloudIcon className="opacity-40" />
                </div>
              </div>

              {/* Today Subscription Usage */}
              <div className="bg-white rounded-lg p-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-black opacity-70 mb-1">
                      Used Today
                    </p>
                    <p className="text-xl font-bold text-black">
                      {formatMinutes(subscriptionStats.usedCapacity)}
                    </p>
                  </div>
                  <ScanHeartIcon className="opacity-40" />
                </div>
              </div>

              {/* Total Capacity */}
              <div className="bg-white rounded-lg p-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-black opacity-70 mb-1">
                      Total Capacity
                    </p>
                    <p className="text-xl font-bold text-black">
                      {formatMinutes(subscriptionStats.totalCapacity)}
                    </p>
                  </div>
                  <ChartPie className="opacity-40" />
                </div>
              </div>
            </div>

            <DashedHr className="my-6" />

            {/* Doctor Device Usage */}
            <div>
              <div className="flex flex-col mb-4">
                <p className="text-sm font-semibold text-black">
                  Doctor Device Usage
                </p>
              </div>
              {/* Bar Chart */}
              <div>
                <DoctorUsageBarChart
                  doctors={doctorStats.doctors}
                  isLoading={adminLoading && !hasInitialized}
                />
              </div>
            </div>

            <DashedHr className="my-8" />

            {/* Subscription Usage Statistics */}
            <div>
              <p className="text-sm font-semibold text-black mb-4">
                Device Capacity Usage
                <span className="text-xs mx-2 font-normal">
                  {subscriptionStats.planName}
                </span>
              </p>

              {/* Capacity Ring */}
              {adminLoading && !hasInitialized ? (
                <SkeletonLoader
                  variant="circle"
                  count={1}
                  className="w-32 h-32"
                />
              ) : (
                <div className="flex flex-col xl:flex-row items-end gap-4 mt-8">
                  <div className="lg:w-32">
                    <CircularProgressBar
                      value1={subscriptionStats.remainingPercentage}
                      value2={subscriptionStats.usagePercentage}
                      color1="var(--color-secondary)"
                      color2="var(--color-primary)"
                      strokeWidth={15}
                    />
                  </div>
                  <div className="text-sm">
                    <p className="text-black">
                      <span className="text-primary">●</span> Used
                    </p>
                    <p className="text-black">
                      <span className="text-secondary">●</span> Remaining
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DOCTOR VIEW */}
        {role === "doctor" && (
          <div className="space-y-8">
            {/* Today's Device Usage */}
            <div>
              <div className="flex flex-col mb-4">
                <p className="text-sm font-semibold text-black">
                  Device Usage Today
                </p>
              </div>

              {doctorLoading && !hasInitialized ? (
                <div className="space-y-4">
                  <SkeletonLoader variant="card" count={2} />
                </div>
              ) : todayUsageStats.hasData ? (
                <div className="space-y-4">
                  {/* Today's Usage Summary */}
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-xs text-black opacity-70 mb-3">
                      Today's Activity
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-2xl font-bold text-black">
                          {todayUsageStats.runs}
                        </p>
                        <p className="text-xs text-black opacity-70">
                          Total Runs
                        </p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-black">
                          {formatMinutes(todayUsageStats.minutes)}
                        </p>
                        <p className="text-xs text-black opacity-70">
                          Total Time
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Average per run */}
                  {todayUsageStats.runs > 0 && (
                    <div className="rounded-lg p-4 bg-white">
                      <p className="text-xs text-black opacity-70 mb-1">
                        Average per Run
                      </p>
                      <p className="text-lg font-semibold text-black">
                        {formatMinutes(
                          Math.round(
                            todayUsageStats.minutes / todayUsageStats.runs
                          )
                        )}
                      </p>
                    </div>
                  )}

                  {/* No usage today message */}
                  {todayUsageStats.runs === 0 && (
                    <div className="bg-white rounded-lg p-4 text-center">
                      <p className="text-sm text-black opacity-60">
                        No device usage recorded today
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-lg p-6 text-center">
                  <LoadingSpinner variant="dots" size="md" color="primary" />
                  <p className="text-sm text-black opacity-60 mt-3">
                    Loading device usage data...
                  </p>
                </div>
              )}
            </div>

            <DashedHr />

            {/* Patient Statistics */}
            <div>
              <div className="flex flex-col">
                <p className="text-sm text-black">Patient Statistic</p>
                <SelectInput
                  label={"time"}
                  name={"selection"}
                  register={register}
                  options={selectOptions}
                  className="font-light text-xs lg:text-sm my-1"
                />
              </div>

              {/* Gender Ring */}
              {doctorLoading && !hasInitialized ? (
                <div className="mt-12">
                  <SkeletonLoader
                    variant="circle"
                    count={1}
                    className="w-32 h-32"
                  />
                </div>
              ) : (
                <div className="flex flex-col xl:flex-row items-end gap-4 mt-12">
                  <div className="lg:w-32">
                    <CircularProgressBar
                      value1={patientStats.genderStats.malePercentage}
                      value2={patientStats.genderStats.femalePercentage}
                      color1="var(--color-primary)"
                      color2="var(--color-tertiary)"
                      strokeWidth={15}
                    />
                  </div>
                  <div className="text-sm">
                    <p className="text-black">
                      <span className="text-primary">●</span> Male
                    </p>
                    <p className="text-black">
                      <span className="text-tertiary">●</span> Female
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
