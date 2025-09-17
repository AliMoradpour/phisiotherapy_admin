// src/pages/Overview/DoctorOverview.jsx
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import SchedulingTable from "./_components/SchedulingTable";
import OverviewList from "./_components/OverviewList";
import TableTitle from "../../UI/TableTitle";
import { Link } from "react-router-dom";
import Statistics from "./_components/Statistics";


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

        <div className="flex items-end gap-2 flex-shrink-0 my-4">
          <h2 className="text-xl font-bold">Today Schedule</h2>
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
