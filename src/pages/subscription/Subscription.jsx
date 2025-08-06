import { useState } from "react";
import SubscriptionCard from "./_components/SubscriptionCard";
import { subscriptionPlan } from "../../constant";
import Button from "../../UI/Button";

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
        <div className="bg-[#000] text-white rounded-xl p-8 w-[28rem] h-[31rem] my-8 animate-fadeIn">
          <h3 className="font-semibold text-lg animate-slideDown">Customize Your Plan</h3>
          <div className="flex justify-center items-center mt-16">
            <div className="border-l pl-10 border-dashed relative">
              <div className="absolute -left-1.5 bottom-0 w-3 h-3 bg-white rounded-full animate-pulse"></div>
              {/* hours */}
              <div className="flex flex-col mb-5 animate-slideUp [animation-delay:0.1s] [animation-fill-mode:both]">
                <label htmlFor="hours" className="text-sm mb-1">
                  Hours :
                </label>
                <input
                  type="text"
                  id="hours"
                  className="rounded-xl border-none outline-none bg-white text-black px-2 h-9 transition-all duration-200 focus:scale-105 focus:shadow-lg"
                />
              </div>
              {/* patients */}
              <div className="flex flex-col mb-5 animate-slideUp [animation-delay:0.2s] [animation-fill-mode:both]">
                <label htmlFor="patient" className="text-sm mb-1">
                  Patients :
                </label>
                <input
                  type="text"
                  id="patient"
                  className="rounded-xl border-none outline-none bg-white text-black px-2 h-9 transition-all duration-200 focus:scale-105 focus:shadow-lg"
                />
              </div>

              <div className="flex items-center gap-4 animate-slideUp [animation-delay:0.3s] [animation-fill-mode:both]">
                <p className="text-xs font-light">Final Price: </p>
                <h5 className="font-bold text-2xl">120$</h5>
              </div>
            </div>
          </div>
          <Button
            varient="subscription"
            className="w-full mt-20 transition-all duration-200 hover:scale-105 active:scale-95 animate-slideUp [animation-delay:0.4s] [animation-fill-mode:both]">
            Buy Now
          </Button>
        </div>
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
        <button type="button" className="text-blue-300 cursor-pointer" onClick={()=> setOpen(open)}>[Terms and Conditions]</button>
      </div>
    </section>
  );
}
