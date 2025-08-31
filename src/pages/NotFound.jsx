import useMoveBack from "../hooks/useMoveBack";

export default function NotFound() {
  return (
    <div className="w-full h-screen overflow-hidden relative">
      {/* Background Image */}
      <div className="absolute bottom-0 right-0 w-full h-screen">
        <svg className="w-full h-full" viewBox="0 0 1570 1018" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M1186.1 1379.69C1650.41 1413.38 1774.22 977.921 2158.71 947.765C2369.19 931.256 2800.32 949.709 2660.06 333.268C2567.79 -64.4334 2110.11 -94.2003 1707.51 182.039C1585.31 246.795 1478 250.051 1355.04 224.975C1232.07 199.898 1042.85 30.153 759.508 34.5012C-93.1685 47.5881 -552.749 1253.52 1186.1 1379.69Z"
            fill="#121212"
          />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 sm:px-6 lg:px-8">
        {/* Error Message */}
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <h1 className="text-white font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl mb-2 sm:mb-4 drop-shadow-lg">
            404
          </h1>
          <h5 className="text-white text-base sm:text-lg md:text-xl lg:text-2xl font-medium drop-shadow-md">
            We're working on it!
          </h5>
          <img src="../../public/assets/Data analyse.svg" alt="data analyst" className="md:w-1/2 xl:w-full mx-auto" />
        </div>

        {/* Go Back Button */}
        <button
          className="bg-white hover:bg-gray-100 flex items-center justify-center gap-2 sm:gap-3 rounded-full px-4 sm:px-6 py-2 sm:py-3 cursor-pointer"
          onClick={useMoveBack()}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="sm:w-[28px] sm:h-[28px] md:w-[32px] md:h-[32px] lg:w-[35px] lg:h-[35px]">
            <path
              d="M6.198 14.9479L24.6431 14.9479C26.9401 14.9479 28.8022 16.81 28.8022 19.107L28.8022 20.6326C28.8022 22.9296 26.9401 24.7917 24.6431 24.7917L10.2084 24.7917"
              stroke="black"
              strokeWidth="2.08134"
              strokeLinejoin="round"
            />
            <path
              d="M9.84375 10.5729C8.13521 12.2815 7.17729 13.2394 5.46875 14.9479L9.84375 19.3229"
              stroke="black"
              strokeWidth="2.08134"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-black font-medium text-sm sm:text-base md:text-lg">Go Back</span>
        </button>
      </div>
    </div>
  );
}
