import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDeviceUsage } from "../../../redux/slices/doctorSlice";
import LoadingSpinner from "../../../UI/LoadingSpinner";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function DeviceUsageStats() {
  const dispatch = useDispatch();
  const { deviceUsage } = useSelector((state) => state.doctor);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dispatch(fetchDeviceUsage()).finally(() => setLoading(false));
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner variant="spinner" size="lg" color="primary" />
      </div>
    );
  }

  if (!deviceUsage) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto w-16 h-16 text-black/20 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="text-black/50">No usage data available</p>
      </div>
    );
  }

  const { today, this_week, last_month, this_year, months } = deviceUsage;

  // Check if all data is zero
  const totalRuns = months.reduce((sum, m) => sum + m.runs, 0);
  const totalMinutes = months.reduce((sum, m) => sum + m.minutes, 0);
  const hasData = totalRuns > 0 || totalMinutes > 0;

  // Calculate max for chart scaling
  const maxMinutes = Math.max(...months.map((m) => m.minutes), 1);

  return (
    <div className="space-y-6 p-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today"
          runs={today.runs}
          minutes={today.minutes}
          color="primary"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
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
          runs={this_week.runs}
          minutes={this_week.minutes}
          color="secondary"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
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
          runs={last_month.runs}
          minutes={last_month.minutes}
          color="tertiary"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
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
          runs={this_year.runs}
          minutes={this_year.minutes}
          color="primary-dark"
          icon={
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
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

      {/* Monthly Breakdown */}
      <div className="bg-white rounded-xl p-6 border-2 border-black/10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-black">
            Monthly Breakdown
          </h3>
          {!hasData && (
            <span className="text-xs text-tertiary bg-tertiary/10 px-3 py-1 rounded-full border border-tertiary/30">
              No activity recorded yet
            </span>
          )}
        </div>

        {hasData ? (
          <>
            {/* Chart */}
            <div className="space-y-3 mb-6">
              {months.map((monthData) => {
                const percentage =
                  maxMinutes > 0 ? (monthData.minutes / maxMinutes) * 100 : 0;
                const hasActivity = monthData.minutes > 0;

                return (
                  <div
                    key={monthData.month}
                    className="flex items-center gap-3"
                  >
                    <span className="text-sm font-medium text-black/70 w-8">
                      {MONTH_NAMES[monthData.month - 1]}
                    </span>
                    <div className="flex-1 bg-black/5 rounded-full h-10 relative overflow-hidden">
                      {hasActivity && (
                        <div
                          className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      )}
                      <div className="absolute inset-0 flex items-center px-3 text-xs font-medium">
                        {hasActivity && (
                          <span
                            className={
                              monthData.minutes > maxMinutes * 0.3
                                ? "text-white"
                                : "text-black/70"
                            }
                          >
                            {monthData.runs} runs • {monthData.minutes} min
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-sm text-black/60 w-20 text-right">
                      {monthData.minutes} min
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-black/10">
              <div className="text-center bg-primary/5 rounded-lg p-4 border border-primary/20">
                <p className="text-3xl font-bold text-primary">{totalRuns}</p>
                <p className="text-sm text-black/60 mt-1">Total Runs</p>
              </div>
              <div className="text-center bg-primary/5 rounded-lg p-4 border border-primary/20">
                <p className="text-3xl font-bold text-primary">
                  {totalMinutes}
                </p>
                <p className="text-sm text-black/60 mt-1">Total Minutes</p>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <svg
              className="mx-auto w-20 h-20 text-black/20 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <p className="text-black text-lg font-medium mb-2">
              No Device Usage Yet
            </p>
            <p className="text-black/50 text-sm max-w-md mx-auto">
              Start using your devices to see usage statistics and insights
              here.
            </p>
          </div>
        )}
      </div>

      {/* Additional Insights */}
      {hasData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InsightCard
            title="Peak Month"
            value={
              MONTH_NAMES[
                months.reduce(
                  (max, month, idx, arr) =>
                    month.minutes > arr[max].minutes ? idx : max,
                  0
                ).month - 1
              ]
            }
            subtitle={`${Math.max(...months.map((m) => m.minutes))} minutes`}
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            }
          />

          <InsightCard
            title="Average/Month"
            value={`${Math.round(totalMinutes / 12)} min`}
            subtitle={`${Math.round(totalRuns / 12)} runs per month`}
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
          />

          <InsightCard
            title="Active Months"
            value={`${months.filter((m) => m.minutes > 0).length}/12`}
            subtitle="Months with activity"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ title, runs, minutes, color, icon }) {
  const colorClasses = {
    primary: "from-primary/90 to-primary border-primary/30",
    secondary: "from-secondary/90 to-secondary border-secondary/30",
    tertiary: "from-tertiary/90 to-tertiary border-tertiary/30",
    "primary-dark": "from-primary to-primary/70 border-primary/40",
  };

  const isEmpty = runs === 0 && minutes === 0;

  return (
    <div
      className={`bg-gradient-to-br ${
        colorClasses[color]
      } rounded-xl p-5 shadow-lg border-2 ${
        isEmpty ? "opacity-60" : ""
      } hover:shadow-xl transition-all`}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-white/90">{title}</h4>
        <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm text-white">
          {icon}
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-bold text-white">{runs}</p>
        <p className="text-sm text-white/80">
          <span className="font-medium">{minutes}</span>{" "}
          {isEmpty ? "no activity" : "minutes"}
        </p>
      </div>
    </div>
  );
}

// Insight Card Component
function InsightCard({ title, value, subtitle, icon }) {
  return (
    <div className="bg-white rounded-lg p-4 border-2 border-black/10 hover:border-primary/40 transition-all">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</div>
        <p className="text-sm font-medium text-black/60">{title}</p>
      </div>
      <p className="text-2xl font-bold text-black mb-1">{value}</p>
      <p className="text-xs text-black/50">{subtitle}</p>
    </div>
  );
}