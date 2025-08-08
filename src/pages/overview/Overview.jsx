import { Link } from "react-router-dom";
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import DoctorList from "./_components/DoctorList";
import Statistics from "./_components/Statistics";
import SubscriptionOverview from "./_components/SubscriptionOverview";

export default function Overview() {
  return (
    <div className="grid grid-cols-10">
      <Statistics />

      <div className="col-span-8 max-h-screen overflow-y-clip px-8 pt-8">
        <div className="w-full flex justify-end">
          <UserInfo />
        </div>

        <div className="flex items-end gap-2">
          <h2 className="text-xl font-bold">Subscription</h2>
          <p className="text-sm text-gray-600">
            420 hours left, <strong>20</strong> days left
          </p>
        </div>

        <div className="flex items-center justify-around">
          <SubscriptionOverview progress={20} label="Device Left" />
          <SubscriptionOverview progress={90} label="Patient Left" />
          <SubscriptionOverview progress={60} label="Hours Left" />
        </div>

        <DashedHr />

        <section className="h-[444px]">
          {/* title & viewAll BTN */}
          <div className="flex justify-between">
            <h2 className="text-xl font-bold">Doctors</h2>
            <Link to={"/doctors"} className="flex items-center text-xs">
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

          <div className="flex text-black text-xs ml-32 my-2">
            <p>name</p>
            <p className="ml-[21%]">devices</p>
            <p className="ml-[18%]">patient NO</p>
            <p className="ml-[17%]">usage</p>
          </div>

          <div className="max-h-[85%] overflow-y-auto">
            <DoctorList />
          </div>
        </section>
      </div>
    </div>
  );
}
