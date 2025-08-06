import { useState } from "react";
import SubscriptionCard from "./_components/SubscriptionCard";
import { subscriptionPlan } from "../../constant";
import CustomePlan from "./_components/CustomePlan";

export default function Subscription() {
  const [customeSub, setCustomeSub] = useState(false);

  return (
    <section className="w-full flex flex-col items-center">
      <h1 className="text-4xl font-bold">Choose Your Plan</h1>
      <div className="bg-gray-300 py-0.75 px-0.75 shadow-[inset_0_4px_8px_0_rgb(0,0,0,0.2)] rounded-full text-black text-sm space-x-3 my-4">
        <button
          type="button"
          onClick={() => setCustomeSub(false)}
          className={`px-1.5 py-1 cursor-pointer transition-all duration-300 ${
            customeSub ? "text-gray-400 font-light" : "bg-white rounded-full font-medium"
          }`}>
          Suggestion
        </button>
        <button
          type="button"
          onClick={() => setCustomeSub(true)}
          className={`px-1.5 py-1 cursor-pointer transition-all duration-300 ${
            customeSub ? "bg-white rounded-full font-medium" : "text-gray-400 font-light"
          }`}>
          Customeize
        </button>
      </div>

      {customeSub ? (
        <CustomePlan />
      ) : (
        <div className="flex items-end gap-12">
          {subscriptionPlan.map(({ id, popular, inUse, title, price, off, options }) => (
            <SubscriptionCard
              key={id}
              popular={popular}
              inUse={inUse}
              title={title}
              price={price}
              off={off}
              options={options}
            />
          ))}
        </div>
      )}

      <div className="flex items-end gap-1">
        <p className="mt-14 -ml-20">
          Subscribe now to unlock full access to all features and services. <br /> By purchasing a plan, you confirm
          that you have read and agreed to our
        </p>
        <button type="button" className="text-blue-300 cursor-pointer" onClick={() => setOpen(open)}>
          [Terms and Conditions]
        </button>
      </div>
    </section>
  );
}
