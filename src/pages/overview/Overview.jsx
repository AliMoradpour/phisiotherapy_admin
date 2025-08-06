import Statistics from "./components/Statistics";
import SubscriptionOverview from "./components/SubscriptionOverview";

export default function Overview() {
  return (
    <div className="grid grid-cols-5">
      <Statistics />

      <div className="col-span-4 pt-8">
        

        <h2 className="text-xl font-semibold">Subscription</h2>
        <p className="text-sm text-gray-600">
          420 hours left, <strong>20</strong> days left
        </p>

        <div className="flex items-center justify-around">
          <SubscriptionOverview progress={20} label="Used Left" />
          <SubscriptionOverview progress={90} label="Patient Left" />
          <SubscriptionOverview progress={60} label="Hours Left" />
        </div>
      </div>
    </div>
  );
}
