import { useState } from "react";
import SubscriptionCard from "./_components/SubscriptionCard";
import { subscriptionPlan } from "../../constant";
import CustomePlan from "./_components/CustomePlan";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";

export default function Subscription() {
  const [customeSub, setCustomeSub] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <section className="w-full flex flex-col items-center ">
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
        <div className="flex gap-4 lg:flex-row items-end lg:gap-12">
          {subscriptionPlan.map(({ id, popular, inUse, title, price, off, options }) => (
            <SubscriptionCard
              key={id}
              popular={popular}
              inUse={inUse}
              title={title}
              price={price}
              off={off}
              options={options}
              setOpen={setOpen}
            />
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Terms and Conditions" size="xl">
        <div className="bg-[#E9E9E9] rounded-xl p-4 max-h-96 overflow-y-auto">
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequuntur aut cupiditate corrupti qui. Tenetur,
            ipsam sint. Officiis, iste. Explicabo culpa voluptates fuga minima, deleniti laborum dolorum quae repellat
            quod dicta! Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequuntur aut cupiditate corrupti
            qui. Tenetur, ipsam sint. Officiis, iste. Explicabo culpa voluptates fuga minima, deleniti laborum dolorum
            quae repellat quod dicta! Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequuntur aut
            cupiditate corrupti qui. Tenetur, ipsam sint. Officiis, iste. Explicabo culpa voluptates fuga minima,
            deleniti laborum dolorum quae repellat quod dicta! Lorem ipsum dolor sit amet consectetur adipisicing elit.
            Consequuntur aut cupiditate corrupti qui. Tenetur, ipsam sint. Officiis, iste. Explicabo culpa voluptates
            fuga minima, deleniti laborum dolorum quae repellat quod dicta! Lorem ipsum dolor sit amet consectetur
            adipisicing elit. Consequuntur aut cupiditate corrupti qui. Tenetur, ipsam sint. Officiis, iste. Explicabo
            culpa voluptates fuga minima, deleniti laborum dolorum quae repellat quod dicta! Lorem ipsum dolor sit amet
            consectetur adipisicing elit. Consequuntur aut cupiditate corrupti qui. Tenetur, ipsam sint. Officiis, iste.
            Explicabo culpa voluptates fuga minima, deleniti laborum dolorum quae repellat quod dicta!
          </p>
        </div>
        <div className="flex justify-end mt-4 gap-3">
          <Button varient="outline" className="flex gap-1" onClick={() => setOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12C1.25 6.07 6.07 1.25 12 1.25C17.93 1.25 22.75 6.07 22.75 12C22.75 17.93 17.93 22.75 12 22.75ZM12 2.75C6.9 2.75 2.75 6.9 2.75 12C2.75 17.1 6.9 21.25 12 21.25C17.1 21.25 21.25 17.1 21.25 12C21.25 6.9 17.1 2.75 12 2.75Z"
                fill="#121212"
              />
              <path
                d="M9.16986 15.5799C8.97986 15.5799 8.78986 15.5099 8.63986 15.3599C8.34986 15.0699 8.34986 14.5899 8.63986 14.2999L14.2999 8.63986C14.5899 8.34986 15.0699 8.34986 15.3599 8.63986C15.6499 8.92986 15.6499 9.40986 15.3599 9.69986L9.69986 15.3599C9.55986 15.5099 9.35986 15.5799 9.16986 15.5799Z"
                fill="#121212"
              />
              <path
                d="M14.8299 15.5799C14.6399 15.5799 14.4499 15.5099 14.2999 15.3599L8.63986 9.69986C8.34986 9.40986 8.34986 8.92986 8.63986 8.63986C8.92986 8.34986 9.40986 8.34986 9.69986 8.63986L15.3599 14.2999C15.6499 14.5899 15.6499 15.0699 15.3599 15.3599C15.2099 15.5099 15.0199 15.5799 14.8299 15.5799Z"
                fill="#121212"
              />
            </svg>
            Declain
          </Button>
          <Button varient="primary" className="flex gap-1">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12C1.25 6.07 6.07 1.25 12 1.25C17.93 1.25 22.75 6.07 22.75 12C22.75 17.93 17.93 22.75 12 22.75ZM12 2.75C6.9 2.75 2.75 6.9 2.75 12C2.75 17.1 6.9 21.25 12 21.25C17.1 21.25 21.25 17.1 21.25 12C21.25 6.9 17.1 2.75 12 2.75Z"
                fill="white"
              />
              <path
                d="M10.5799 15.5801C10.3799 15.5801 10.1899 15.5001 10.0499 15.3601L7.21994 12.5301C6.92994 12.2401 6.92994 11.7601 7.21994 11.4701C7.50994 11.1801 7.98994 11.1801 8.27994 11.4701L10.5799 13.7701L15.7199 8.6301C16.0099 8.3401 16.4899 8.3401 16.7799 8.6301C17.0699 8.9201 17.0699 9.4001 16.7799 9.6901L11.1099 15.3601C10.9699 15.5001 10.7799 15.5801 10.5799 15.5801Z"
                fill="white"
              />
            </svg>
            Accept Terms
          </Button>
        </div>
      </Modal>

      <div className="text-xs lg:text-sm xl:text-base lg:-ml-[20%]">
          <span>
            Subscribe now to unlock full access to all features and services. <br /> By purchasing a plan, you confirm
            that you have read and agreed to our
          </span>
          <button type="button" className="text-blue-300 cursor-pointer" onClick={() => setOpen(true)}>
            [Terms and Conditions]
          </button>
      </div>
    </section>
  );
}
