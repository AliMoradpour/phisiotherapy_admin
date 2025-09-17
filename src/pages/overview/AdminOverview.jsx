// src/pages/Overview/AdminOverview.jsx
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSubscription } from "../../redux/slices/adminSlice";
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import SubscriptionOverview from "./_components/SubscriptionOverview";
import Statistics from "./_components/Statistics";
import OverviewList from "./_components/OverviewList";
import TableTitle from "../../UI/TableTitle";
import { Link } from "react-router-dom";

export default function AdminOverview() {
  const dispatch = useDispatch();
  const { subscription, subscriptionLoading, subscriptionError } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchSubscription());
  }, [dispatch]);

  if (subscriptionLoading) {
    return <p className="text-center text-gray-500">Loading subscription...</p>;
  }
  if (subscriptionError) {
    return <p className="text-center text-red-500">Error: {subscriptionError}</p>;
  }
  if (!subscription) {
    return <p className="text-center text-gray-500 animate-pulse">Loading Subscriptions</p>;
  }

  const { total_capacity_minutes, remaining } = subscription;
  const hoursProgress =
    total_capacity_minutes > 0 ? Math.round((remaining / total_capacity_minutes) * 100) : 0;

  const remainingHours = Math.floor(remaining / 60);
  const remainingDays = Math.floor(remainingHours / 24);

  // Mocked values
  const deviceProgress = 20;
  const patientProgress = 90;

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
          <p className="text-sm text-gray-600">
            {remainingHours} hours left, <strong>{remainingDays}</strong> days left
          </p>
        </div>

        <div className="flex items-center justify-around flex-shrink-0">
          <SubscriptionOverview progress={deviceProgress} label="Device Left" />
          <SubscriptionOverview progress={patientProgress} label="Patient Left" />
          <SubscriptionOverview progress={hoursProgress} label="Hours Left" />
        </div>

        <div className="flex-shrink-0">
          <DashedHr />
        </div>

        <section className="flex-1 flex flex-col overflow-hidden mt-4" style={{ minHeight: 0 }}>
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
