import { Link } from "react-router-dom";
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import OverviewList from "./_components/OverviewList";
import Statistics from "./_components/Statistics";
import SubscriptionOverview from "./_components/SubscriptionOverview";
import { useSelector } from "react-redux";
import SchedulingTable from "./_components/SchedulingTable";
import TableTitle from "../../UI/TableTitle";
import { useEffect, useState } from "react";
import http from "../../services/httpService";

export default function Overview() {
  const { role } = useSelector((state) => state.auth);

  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const res = await http.get("/admin/subscriptions");
        if (res.data && res.data.length > 0) {
          setSubscription(res.data[0]); // assuming only one active subscription
        }
      } catch (err) {
        console.error("Failed to fetch subscription:", err);
      }
    };

    fetchSubscription();
  }, []);

  if (!subscription) {
    return <p className="text-center text-gray-500">Loading subscription...</p>;
  }

  const { total_capacity_minutes, used_capacity_minutes, remaining } = subscription;

  const hoursProgress = Math.round((remaining / total_capacity_minutes) * 100);

  // For now I’ll mock "Device Left" and "Patient Left"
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

        {/* admin - title */}
        {role == "admin" && (
          <div className="flex items-end gap-2 flex-shrink-0">
            <h2 className="text-xl font-bold">Subscription</h2>
            <p className="text-sm text-gray-600">
              420 hours left, <strong>20</strong> days left
            </p>
          </div>
        )}

        {/* doctor - title */}
        {role == "doctor" && (
          <div className="flex items-end gap-2 flex-shrink-0 my-4">
            <h2 className="text-xl font-bold">Today Schedule</h2>
          </div>
        )}

        {/* admin - subscription Detail */}
        {role == "admin" && (
          <div className="flex items-center justify-around flex-shrink-0">
            <SubscriptionOverview progress={deviceProgress} label="Device Left" />
            <SubscriptionOverview progress={patientProgress} label="Patient Left" />
            <SubscriptionOverview progress={hoursProgress} label="Hours Left" />
          </div>
        )}

        {/* doctor - Schedule Table */}
        {role == "doctor" && <SchedulingTable />}

        <div className="flex-shrink-0">
          <DashedHr />
        </div>

        <section className="flex-1 flex flex-col overflow-hidden mt-4" style={{ minHeight: 0 }}>
          {/* title & viewAll BTN */}
          <div className="flex justify-between flex-shrink-0 mb-4">
            <h2 className="text-xl font-bold">{role == "admin" ? "Doctor" : "Patient"}</h2>
            <Link to={role == "admin" ? "/doctors" : "/patients"} className="flex items-center text-xs">
              View All
              <svg width="18" height="19" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  opacity="0.4"
                  d="M13.2301 9.01953L8.18005 12.8095V18.4195C8.18005 19.3795 9.34005 19.8595 10.0201 19.1795L15.2001 13.9995C16.0301 13.1695 16.0301 11.8195 15.2001 10.9895L13.2301 9.01953Z"
                  fill="#171717"
                />
                <path
                  d="M8.18005 6.57993V12.8099L13.2301 9.01993L10.0201 5.80993C9.34005 5.13993 8.18005 5.61993 8.18005 6.57993Z"
                  fill="#171717"
                />
              </svg>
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
