// src/pages/Overview/DoctorOverview.jsx
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import SchedulingTable from "./_components/SchedulingTable";
import OverviewList from "./_components/OverviewList";
import TableTitle from "../../UI/TableTitle";
import { Link } from "react-router-dom";
import Statistics from "./_components/Statistics";
import Button from "../../UI/Button";

export default function DoctorOverview() {
  return (
    <div className="grid grid-cols-12 h-screen overflow-hidden">
      <div className="col-span-3 bg-[#EFEFEF] py-10 px-4">
        <Statistics />
      </div>

      <div className="col-span-9 px-7 pt-8 flex flex-col h-full overflow-hidden">
        <div className="w-full flex justify-end flex-shrink-0">
          <UserInfo />
        </div>

        <div className="flex items-center justify-between gap-2 flex-shrink-0 my-4">
          <h2 className="text-xl font-bold">Today Schedule</h2>
          <Button varient="primary" onClick={() => {}} className="inline-flex items-center justify-center gap-1">
            <svg width="20" height="20" viewBox="0 0 25 26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M8.19336 13H16.3867"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.29 17.0967V8.90332"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.21751 23.2416H15.3625C20.4833 23.2416 22.5317 21.1933 22.5317 16.0725V9.92747C22.5317 4.80663 20.4833 2.7583 15.3625 2.7583H9.21751C4.09667 2.7583 2.04834 4.80663 2.04834 9.92747V16.0725C2.04834 21.1933 4.09667 23.2416 9.21751 23.2416Z"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Add Appoinment
          </Button>
        </div>

        <SchedulingTable />

        <div className="flex-shrink-0">
          <DashedHr />
        </div>

        <section className="flex-1 flex flex-col overflow-hidden mt-4" style={{ minHeight: 0 }}>
          <div className="flex justify-between flex-shrink-0 mb-4">
            <h2 className="text-xl font-bold">Patient</h2>
            <Link to="/patients" className="flex items-center text-xs">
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
