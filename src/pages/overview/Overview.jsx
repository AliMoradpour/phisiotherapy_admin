import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import DoctorList from "./_components/DoctorList";
import Statistics from "./_components/Statistics";
import SubscriptionOverview from "./_components/SubscriptionOverview";

export default function Overview() {
  return (
    <div className="grid grid-cols-5">
      <Statistics />

      <div className="col-span-4 p-8">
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

        <section className="max-h-1/6 overflow-y-auto">
          <DoctorList />
        </section>
        
      </div>
    </div>
  );
}
