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
  const remainingCapacityMinutes = Number(subscriptionData?.remaining) || 0;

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

  // ============ CONVERT REMAINING MINUTES TO DAYS AND HOURS ============
  const MINUTES_PER_DAY = 24 * 60; // 1440 minutes in a day
  const MINUTES_PER_HOUR = 60;

  const remainingDays = Math.floor(remainingCapacityMinutes / MINUTES_PER_DAY);
  const remainingMinutesAfterDays = remainingCapacityMinutes % MINUTES_PER_DAY;
  const remainingHours = Math.floor(
    remainingMinutesAfterDays / MINUTES_PER_HOUR
  );
  const remainingMinutes = remainingMinutesAfterDays % MINUTES_PER_HOUR;

  // Format the display string
  const timeLeftText = (() => {
    const parts = [];
    if (remainingDays > 0)
      parts.push(`${remainingDays} day${remainingDays > 1 ? "s" : ""}`);
    if (remainingHours > 0)
      parts.push(`${remainingHours} hour${remainingHours > 1 ? "s" : ""}`);
    if (remainingMinutes > 0 && remainingDays === 0) {
      parts.push(
        `${remainingMinutes} minute${remainingMinutes > 1 ? "s" : ""}`
      );
    }
    return parts.length > 0 ? parts.join(" and ") + " left" : "No time left";
  })();

  return (
    <div className="grid grid-cols-12 h-screen overflow-hidden">
      <div className="col-span-3 bg-[#EFEFEF] py-10 px-4">
        <Statistics />
      </div>

      <div className="col-span-9 px-7 pt-8 flex flex-col h-full overflow-hidden">
        <div className="w-full flex justify-end flex-shrink-0">
          <UserInfo />
        </div>

        <div className="flex items-end gap-2 flex-shrink-0">
          <h2 className="text-xl font-bold">Subscription</h2>
          <p className="text-sm text-gray-600">{timeLeftText}</p>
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
