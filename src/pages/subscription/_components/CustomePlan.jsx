import Button from "../../../UI/Button";


export default function CustomePlan() {
  return (
    <div className="bg-[#000] text-white rounded-xl p-8 w-[28rem] h-[28rem] my-4 animate-fadeIn">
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
  );
}
