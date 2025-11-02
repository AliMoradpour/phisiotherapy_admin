import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import {
  fetchAllDoctors,
  fetchSubscription,
} from "../../redux/slices/adminSlice";
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import SubscriptionOverview from "./_components/SubscriptionOverview";
import Statistics from "./_components/Statistics";
import OverviewList from "./_components/OverviewList";
import TableTitle from "../../UI/TableTitle";

import LoadingSpinner from "../../UI/LoadingSpinner";
import SkeletonLoader from "../../UI/SkeletonLoader";

const MINUTES_PER_PATIENT = 30;

// ============ CALCULATE SUBSCRIPTION TIME REMAINING ============
const calculateSubscriptionTimeRemaining = (endDate) => {
  if (!endDate) return "No subscription data";

  const today = new Date();
  const end = new Date(endDate);

  // Check if expired
  if (end < today) {
    return "Subscription expired";
  }

  // Calculate difference in milliseconds
  const diffTime = end - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Calculate years, months, and days
  const years = Math.floor(diffDays / 365);
  const remainingAfterYears = diffDays % 365;
  const months = Math.floor(remainingAfterYears / 30);
  const days = remainingAfterYears % 30;

  // Build the display string
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
  if (days > 0) parts.push(`${days} day${days > 1 ? "s" : ""}`);

  return parts.length > 0
    ? parts.join(" and ") + " left"
    : "Less than 1 day left";
};

// ============ CALCULATE REMAINING USAGE HOURS ============
const calculateRemainingUsageHours = (remainingMinutes) => {
  if (!remainingMinutes || remainingMinutes <= 0) {
    return "No usage hours left";
  }

  const hours = Math.floor(remainingMinutes / 60);
  const minutes = remainingMinutes % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours} hour${hours > 1 ? "s" : ""}`);
  if (minutes > 0) parts.push(`${minutes} minute${minutes > 1 ? "s" : ""}`);

  return parts.length > 0 ? parts.join(" and ") : "Less than 1 minute";
};

export default function AdminOverview() {
  const dispatch = useDispatch();
  const { subscription, subscriptionLoading, subscriptionError } = useSelector(
    (state) => state.admin
  );
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    if (!hasFetchedRef.current && !subscription && !subscriptionLoading) {
      dispatch(fetchSubscription());
      dispatch(fetchAllDoctors());
      hasFetchedRef.current = true;
    }
  }, [dispatch, subscription, subscriptionLoading]);

  if (subscriptionLoading) {
    return (
      <div className="grid grid-cols-12 h-screen overflow-hidden">
        <div className="col-span-3 bg-[#EFEFEF] py-10 px-4">
          <SkeletonLoader variant="card" count={3} />
        </div>

        <div className="col-span-9 px-7 pt-8 flex flex-col h-full overflow-hidden">
          <div className="w-full flex justify-end flex-shrink-0 mb-4">
            <SkeletonLoader variant="circle" count={1} />
          </div>

          <div className="flex items-end gap-2 flex-shrink-0 mb-4">
            <div className="w-48 h-8">
              <SkeletonLoader variant="text" count={1} />
            </div>
          </div>

          <div className="flex items-center justify-around flex-shrink-0 mb-6">
            <SkeletonLoader variant="circle" count={2} />
          </div>

          <div className="flex-shrink-0">
            <DashedHr />
          </div>

          <section className="flex-1 flex flex-col overflow-hidden mt-4">
            <SkeletonLoader variant="list" count={5} />
          </section>
        </div>
      </div>
    );
  }

  if (subscriptionError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-center text-red-500">Error: {subscriptionError}</p>
      </div>
    );
  }

  if (!subscription || subscription.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <LoadingSpinner
          variant="ring"
          size="xl"
          color="primary"
          text="Loading Subscriptions"
        />
      </div>
    );
  }

  // Handle both array and object subscription data
  const subscriptionData = Array.isArray(subscription)
    ? subscription[0]
    : subscription;

  // Safe access to subscription properties with defaults
  const totalCapacityMinutes =
    Number(subscriptionData?.total_capacity_minutes) || 0;
  const remainingCapacityMinutes = Number(subscriptionData?.remaining) || 0; // Direct from backend

  // Calculate patient capacity
  const totalPatientCapacity = Math.floor(
    totalCapacityMinutes / MINUTES_PER_PATIENT
  );
  const remainingPatientCapacity = Math.floor(
    remainingCapacityMinutes / MINUTES_PER_PATIENT
  );

  // Calculate progress percentages
  const hoursProgress =
    totalCapacityMinutes > 0
      ? Math.round((remainingCapacityMinutes / totalCapacityMinutes) * 100)
      : 0;

  const patientProgress =
    totalPatientCapacity > 0
      ? Math.round((remainingPatientCapacity / totalPatientCapacity) * 100)
      : 0;

  // ============ CALCULATE SUBSCRIPTION TIME REMAINING (BASED ON end_date) ============
  const subscriptionTimeLeft = calculateSubscriptionTimeRemaining(
    subscriptionData?.end_date
  );

  // ============ CALCULATE REMAINING USAGE HOURS (from backend's 'remaining' field) ============
  const usageHoursLeft = calculateRemainingUsageHours(remainingCapacityMinutes);

  return (
    <div className="grid grid-cols-12 h-screen overflow-hidden">
      <div className="col-span-3 bg-[#EFEFEF] py-10 px-4">
        <Statistics />
      </div>

      <div className="col-span-9 px-7 pt-8 flex flex-col h-full overflow-hidden">
        <div className="w-full flex justify-end flex-shrink-0">
          <UserInfo />
        </div>

        {/* Subscription Header with Time & Usage Info */}
        <div className="flex flex-col gap-1 flex-shrink-0 mb-4">
          <div className="flex items-end gap-2">
            <h2 className="text-xl font-bold">Subscription</h2>
            <p className="text-sm text-black/60">{subscriptionTimeLeft}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-black/60">Usage remaining:</span>
            <p className="text-xs font-medium text-primary">{usageHoursLeft}</p>
          </div>
        </div>

        <div className="flex items-center justify-around flex-shrink-0">
          <SubscriptionOverview
            progress={patientProgress}
            label={`Patients Left`}
          />
          <SubscriptionOverview progress={hoursProgress} label={`Hours Left`} />
        </div>

        <div className="flex-shrink-0">
          <DashedHr />
        </div>

        <section
          className="flex-1 flex flex-col overflow-hidden mt-4"
          style={{ minHeight: 0 }}
        >
          <div className="flex justify-between flex-shrink-0 mb-4">
            <h2 className="text-xl font-bold">Doctor</h2>
            <Link to="/doctors" className="flex items-center text-xs">
              View All →
            </Link>
          </div>

          <div className="flex-shrink-0">
            <TableTitle />
          </div>

          <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
            <div className="pb-8">
              <OverviewList />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
