import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctorDeviceUsage } from "../../../redux/slices/adminSlice";
import SkeletonLoader from "../../../UI/SkeletonLoader";

const StatCard = ({ title, runs, minutes, icon }) => (
  <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-medium text-gray-600">{title}</h3>
      {icon}
    </div>
    <div className="space-y-1">
      <p className="text-2xl font-bold text-gray-900">{runs}</p>
      <p className="text-xs text-gray-500">{minutes} minutes</p>
    </div>
  </div>
);

const MonthlyChart = ({ months }) => {
  const maxMinutes = Math.max(...months.map((m) => m.minutes), 1);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4">Monthly Usage</h3>
      <div className="flex items-end justify-between gap-2 h-48">
        {months.map((month) => {
          const height = maxMinutes > 0 ? (month.minutes / maxMinutes) * 100 : 0;
          return (
            <div key={month.month} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center justify-end h-40">
                <div
                  className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600 relative group"
                  style={{ height: `${height}%`, minHeight: month.minutes > 0 ? "4px" : "0" }}>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {month.runs} runs
                    <br />
                    {month.minutes} min
                  </div>
                </div>
              </div>
              <span className="text-xs text-gray-600">{monthNames[month.month - 1]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function DeviceUsageStats({ doctorId }) {
  const dispatch = useDispatch();
  const { doctorDeviceUsage, deviceUsageLoading, deviceUsageError } = useSelector((state) => state.admin);

  useEffect(() => {
    if (doctorId) {
      dispatch(fetchDoctorDeviceUsage(doctorId));
    }
  }, [dispatch, doctorId]);

  if (deviceUsageLoading) {
    return <SkeletonLoader variant="card" count={1} className="my-6" />;
  }

  if (deviceUsageError) {
    return (
      <div className="my-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">Failed to load device usage data</p>
      </div>
    );
  }

  // Add defensive checks
  if (!doctorDeviceUsage || typeof doctorDeviceUsage !== 'object') {
    return null;
  }

  // Safely access nested properties with fallbacks
  const usageData = {
    today: doctorDeviceUsage.today || { runs: 0, minutes: 0 },
    this_week: doctorDeviceUsage.this_week || { runs: 0, minutes: 0 },
    last_month: doctorDeviceUsage.last_month || { runs: 0, minutes: 0 },
    this_year: doctorDeviceUsage.this_year || { runs: 0, minutes: 0 },
    months: doctorDeviceUsage.months || []
  };

  return (
    <div className="my-8 space-y-6">
      <h2 className="text-xl font-bold">Device Usage Statistics</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today"
          runs={usageData.today.runs}
          minutes={usageData.today.minutes}
          icon={
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
        <StatCard
          title="This Week"
          runs={usageData.this_week.runs}
          minutes={usageData.this_week.minutes}
          icon={
            <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />
        <StatCard
          title="Last Month"
          runs={usageData.last_month.runs}
          minutes={usageData.last_month.minutes}
          icon={
            <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          }
        />
        <StatCard
          title="This Year"
          runs={usageData.this_year.runs}
          minutes={usageData.this_year.minutes}
          icon={
            <svg className="w-5 h-5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
          }
        />
      </div>

      {/* Monthly Chart */}
      {usageData.months.length > 0 && <MonthlyChart months={usageData.months} />}
    </div>
  );
}