import { useDispatch, useSelector } from "react-redux";
import Button from "../../../UI/Button";
import formatNumberWithCommas from "../../../utils/formatNumberWithCommas";

export default function SubscriptionCard({
  id,
  popular = false,
  inUse = false,
  clinicId,
  title,
  price,
  off = "",
  features = [],
  onBuyClick,
  isLoading = false
}) {
  const dispatch = useDispatch();
  const { paymentLoading } = useSelector((state) => state.admin);

  const handleBuyNow = () => {
    if (!inUse && !paymentLoading && !isLoading) {
      onBuyClick(id);
    }
  };

  return (
    <div className="my-8">
      <div className={`bg-[#000] text-white w-50 lg:w-58 xl:w-62 min-h-[400px] ${
        popular ? "-mt-4" : ""
      } rounded-2xl p-4 flex flex-col relative`}>
        
        {/* Popular Badge */}
        {popular && (
          <div className="absolute -top-2 -right-2 bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
            ⭐
            Popular
          </div>
        )}

        {/* Discount Badge */}
        {off && (
          <div className="absolute -top-2 -left-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            {off}% OFF
          </div>
        )}

        <div className="flex-grow">
          <h5 className="font-semibold text-lg mb-2">{title}</h5>
          
          <div className="flex items-end mb-4">
            <h3 className="font-bold text-2xl">${formatNumberWithCommas(price)}</h3>
            <p className="text-sm opacity-80">/mo</p>
          </div>

          {/* Features */}
          <div className="space-y-3">
            {features.map((feature, index) => (
              <div key={index} className="flex gap-2 items-start">
                <svg 
                  width="18" 
                  height="18" 
                  viewBox="0 0 22 22" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                  className="flex-shrink-0 mt-0.5"
                >
                  <path
                    d="M11 0C8.82441 0 6.69767 0.645139 4.88873 1.85383C3.07979 3.06253 1.66989 4.78049 0.83733 6.79048C0.00476611 8.80047 -0.213071 11.0122 0.211367 13.146C0.635804 15.2798 1.68345 17.2398 3.22183 18.7782C4.76021 20.3165 6.72022 21.3642 8.85401 21.7886C10.9878 22.2131 13.1995 21.9952 15.2095 21.1627C17.2195 20.3301 18.9375 18.9202 20.1462 17.1113C21.3549 15.3023 22 13.1756 22 11C22 8.08262 20.8411 5.28472 18.7782 3.22182C16.7153 1.15892 13.9174 0 11 0ZM9.42857 15.3921L5.5 11.4636L6.74929 10.2143L9.42857 12.8936L15.2507 7.07143L16.5047 8.31757L9.42857 15.3921Z"
                    fill="white"
                  />
                </svg>
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6">
          <Button
            varient="subscription"
            className={`w-full transform transition-all duration-200 ${
              !inUse && !paymentLoading && !isLoading 
                ? "hover:scale-105 active:scale-95" 
                : ""
            }`}
            disabled={inUse || paymentLoading || isLoading}
            onClick={handleBuyNow}
          >
            {inUse 
              ? "Already In Use" 
              : paymentLoading || isLoading 
                ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </div>
                )
                : "Buy Now"
            }
          </Button>
        </div>

        {/* In Use Indicator */}
        {inUse && (
          <div className="absolute inset-0 bg-black bg-opacity-60 rounded-2xl flex items-center justify-center">
            <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
              Current Plan
            </div>
          </div>
        )}
      </div>
    </div>
  );
}