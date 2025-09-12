import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SubscriptionCard from "./_components/SubscriptionCard";
import CustomePlan from "./_components/CustomePlan";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import { fetchSubscriptionOffers } from "../../redux/slices/adminSlice";

export default function Subscription() {
  const dispatch = useDispatch();
  const { isLoading, subscriptionOffers } = useSelector((state) => state.admin);

  const [isCustom, setIsCustom] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchSubscriptionOffers());
  }, [dispatch]);

  if (isLoading && subscriptionOffers.length === 0) {
    return (
      <section className="w-full flex flex-col items-center justify-center h-64">
        <p className="text-gray-500 text-lg">Loading subscription offers...</p>
      </section>
    );
  }

  return (
    <section className="w-full flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>

      {/* Plan Toggle */}
      <div className="bg-gray-300 py-1 px-1 shadow-inner rounded-full text-black text-sm flex space-x-3 mb-6">
        {["Suggestion", "Customize"].map((label, idx) => {
          const selected = idx === 1 ? isCustom : !isCustom;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setIsCustom(idx === 1)}
              className={`px-3 py-1 rounded-full cursor-pointer transition-all duration-300 ${
                selected ? "bg-white text-black" : "text-gray-400"
              }`}>
              {label}
            </button>
          );
        })}
      </div>

      {/* Plans */}
      {isCustom ? (
        <CustomePlan />
      ) : (
        <div className="flex flex-wrap gap-4 lg:gap-12 justify-center">
          {subscriptionOffers.map(({ plan_id, plan_name, monthly_price, features }) => (
            <SubscriptionCard
              key={plan_id}
              id={plan_id}
              title={plan_name}
              price={monthly_price}
              features={features}
              setOpen={setTermsOpen}
            />
          ))}
        </div>
      )}

      {/* Terms Modal */}
      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Terms and Conditions" size="xl">
        <div className="bg-[#E9E9E9] rounded-xl p-4 max-h-96 overflow-y-auto text-sm">
          <p>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. Consequuntur aut cupiditate corrupti qui. Tenetur,
            ipsam sint. Officiis, iste. Explicabo culpa voluptates fuga minima, deleniti laborum dolorum quae repellat
            quod dicta! {/* Repeat content if needed */}
          </p>
        </div>

        <div className="flex justify-end mt-4 gap-3">
          <Button varient="outline" onClick={() => setTermsOpen(false)}>
            Decline
          </Button>
          <Button varient="primary">Accept Terms</Button>
        </div>
      </Modal>

      {/* Terms trigger */}
      <div className="text-xs lg:text-sm xl:text-base absolute bottom-10 left-[20%]">
        <span>
          Subscribe now to unlock full access to all features and services. <br /> By purchasing a plan, you confirm
          that you have read and agreed to our
        </span>
        <button type="button" className="text-blue-300 cursor-pointer ml-1" onClick={() => setTermsOpen(true)}>
          [Terms and Conditions]
        </button>
      </div>
    </section>
  );
}
