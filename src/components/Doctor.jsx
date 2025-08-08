import { useLocation, useNavigate } from "react-router-dom";

export default function Doctor({ name, device, patient, usage, canceledPatient, isChecked, handleCheck }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isInDoctorsPage = location.pathname === "/doctors";

  return (
    <div>
      <div
        className={`w-full grid grid-cols-12 items-center gap-4 my-2 py-3 px-2 rounded-lg ${
          isChecked ? "text-white bg-black" : "bg-white text-black"
        }`}>
        {/* Checkbox - 1 column */}
        <div className="col-span-1 flex justify-center">
          <input
            type="checkbox"
            className="w-3.5 cursor-pointer accent-gray-400"
            checked={isChecked}
            onChange={handleCheck}
          />
        </div>

        {/* Doctor profile & name - 4 columns */}
        <div className="col-span-4 flex items-center gap-3">
          <img src="assets/doctorProfile.png" alt="doctor Image" className="w-10 h-10 rounded-full flex-shrink-0" />
          <p className="text-sm font-bold truncate">
            <span className="text-xs font-light mr-1">Dr.</span>
            {name}
          </p>
        </div>

        {/* Device number - 1 column */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <svg width="18" height="18" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M22.47 6.91V13.41H2.5V6.91C2.5 4.48 4.48 2.5 6.91 2.5H18.06C20.49 2.5 22.47 4.48 22.47 6.91Z"
              fill="currentColor"
            />
            <path
              d="M2.5 13.4199V13.6199C2.5 16.0599 4.48 18.0299 6.91 18.0299H10.75C11.3 18.0299 11.75 18.4799 11.75 19.0299V19.9999C11.75 20.5499 11.3 20.9999 10.75 20.9999H8.33C7.92 20.9999 7.58 21.3399 7.58 21.7499C7.58 22.1599 7.91 22.4999 8.33 22.4999H16.68C17.09 22.4999 17.43 22.1599 17.43 21.7499C17.43 21.3399 17.09 20.9999 16.68 20.9999H14.26C13.71 20.9999 13.26 20.5499 13.26 19.9999V19.0299C13.26 18.4799 13.71 18.0299 14.26 18.0299H18.07C20.51 18.0299 22.48 16.0499 22.48 13.6199V13.4199H2.5Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{device}</p>
        </div>

        {/* Patient number - 1 column */}
        <div className="col-span-1 flex items-center justify-center gap-1">
          <svg width="18" height="18" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M21.09 22C21.09 22.28 20.87 22.5 20.59 22.5H3.41003C3.13003 22.5 2.91003 22.28 2.91003 22C2.91003 17.86 6.99003 14.5 12 14.5C13.03 14.5 14.03 14.64 14.95 14.91C14.36 15.61 14 16.52 14 17.5C14 18.25 14.21 18.96 14.58 19.56C14.78 19.9 15.04 20.21 15.34 20.47C16.04 21.11 16.97 21.5 18 21.5C19.12 21.5 20.13 21.04 20.85 20.3C21.01 20.84 21.09 21.41 21.09 22Z"
              fill="currentColor"
            />
            <path
              d="M20.97 14.83C20.25 14.01 19.18 13.5 18 13.5C16.88 13.5 15.86 13.96 15.13 14.71C14.43 15.43 14 16.42 14 17.5C14 18.25 14.21 18.96 14.58 19.56C14.78 19.9 15.04 20.21 15.34 20.47C16.04 21.11 16.97 21.5 18 21.5C19.46 21.5 20.73 20.72 21.42 19.56C21.63 19.22 21.79 18.83 21.88 18.43C21.96 18.13 22 17.82 22 17.5C22 16.48 21.61 15.54 20.97 14.83ZM19.5 18.23H18.75V19.01C18.75 19.42 18.41 19.76 18 19.76C17.59 19.76 17.25 19.42 17.25 19.01V18.23H16.5C16.09 18.23 15.75 17.89 15.75 17.48C15.75 17.07 16.09 16.73 16.5 16.73H17.25V16.02C17.25 15.61 17.59 15.27 18 15.27C18.41 15.27 18.75 15.61 18.75 16.02V16.73H19.5C19.91 16.73 20.25 17.07 20.25 17.48C20.25 17.89 19.91 18.23 19.5 18.23Z"
              fill="currentColor"
            />
            <path
              d="M12 12.5C14.7614 12.5 17 10.2614 17 7.5C17 4.73858 14.7614 2.5 12 2.5C9.23858 2.5 7 4.73858 7 7.5C7 10.2614 9.23858 12.5 12 12.5Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{patient}</p>
        </div>

        {/* Canceled Patient - 2 columns (conditional) */}
        {isInDoctorsPage && (
          <div className="col-span-2 flex items-center justify-center gap-1">
            <svg width="18" height="18" viewBox="0 0 25 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12.6001 2C9.9801 2 7.8501 4.13 7.8501 6.75C7.8501 9.32 9.8601 11.4 12.4801 11.49C12.5601 11.48 12.6401 11.48 12.7001 11.49C12.7201 11.49 12.7301 11.49 12.7501 11.49C12.7601 11.49 12.7601 11.49 12.7701 11.49C15.3301 11.4 17.3401 9.32 17.3501 6.75C17.3501 4.13 15.2201 2 12.6001 2Z"
                fill="currentColor"
              />
              <path
                opacity="0.4"
                d="M17.6801 14.1499C14.8901 12.2899 10.3401 12.2899 7.53006 14.1499C6.26006 14.9999 5.56006 16.1499 5.56006 17.3799C5.56006 18.6099 6.26006 19.7499 7.52006 20.5899C8.92006 21.5299 10.7601 21.9999 12.6001 21.9999C14.4401 21.9999 16.2801 21.5299 17.6801 20.5899C18.9401 19.7399 19.6401 18.5999 19.6401 17.3599C19.6301 16.1299 18.9401 14.9899 17.6801 14.1499Z"
                fill="currentColor"
              />
              <path
                d="M13.6601 17.3802L14.5401 16.5002C14.8301 16.2102 14.8301 15.7302 14.5401 15.4402C14.2501 15.1502 13.7701 15.1502 13.4801 15.4402L12.6001 16.3202L11.7201 15.4402C11.4301 15.1502 10.9501 15.1502 10.6601 15.4402C10.3701 15.7302 10.3701 16.2102 10.6601 16.5002L11.5401 17.3802L10.6601 18.2602C10.3701 18.5502 10.3701 19.0302 10.6601 19.3202C10.8101 19.4702 11.0001 19.5402 11.1901 19.5402C11.3801 19.5402 11.5701 19.4702 11.7201 19.3202L12.6001 18.4402L13.4801 19.3202C13.6301 19.4702 13.8201 19.5402 14.0101 19.5402C14.2001 19.5402 14.3901 19.4702 14.5401 19.3202C14.8301 19.0302 14.8301 18.5502 14.5401 18.2602L13.6601 17.3802Z"
                fill="currentColor"
              />
            </svg>
            <p className="font-bold text-sm">{canceledPatient}</p>
          </div>
        )}

        {/* Usage - 2 columns */}
        <div className={`${isInDoctorsPage ? "col-span-2" : "col-span-4"} flex items-center justify-center gap-1`}>
          <svg width="18" height="18" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M12.5 22.5C18.0228 22.5 22.5 18.0228 22.5 12.5C22.5 6.97715 18.0228 2.5 12.5 2.5C6.97715 2.5 2.5 6.97715 2.5 12.5C2.5 18.0228 6.97715 22.5 12.5 22.5Z"
              fill="currentColor"
            />
            <path
              d="M8.82001 16.5201C8.63001 16.5201 8.44001 16.4501 8.29001 16.3001C8.00001 16.0101 8.00001 15.5301 8.29001 15.2401L14.84 8.69016C15.13 8.40016 15.61 8.40016 15.9 8.69016C16.19 8.98016 16.19 9.46015 15.9 9.75015L9.35001 16.3001C9.20001 16.4501 9.01001 16.5201 8.82001 16.5201Z"
              fill="currentColor"
            />
            <path
              d="M9.23001 8.16016C8.42001 8.16016 7.75 8.82017 7.75 9.64017C7.75 10.4502 8.41001 11.1201 9.23001 11.1201C10.04 11.1201 10.71 10.4602 10.71 9.64017C10.7 8.82017 10.04 8.16016 9.23001 8.16016Z"
              fill="currentColor"
            />
            <path
              d="M15.77 13.8906C14.96 13.8906 14.29 14.5506 14.29 15.3706C14.29 16.1806 14.95 16.8506 15.77 16.8506C16.58 16.8506 17.25 16.1906 17.25 15.3706C17.25 14.5506 16.59 13.8906 15.77 13.8906Z"
              fill="currentColor"
            />
          </svg>
          <p className="font-bold text-sm">{usage}</p>
        </div>

        {/* Action Button - 1 column */}
        <div className="col-span-1 flex justify-center">
          {isInDoctorsPage ? (
            <button
              type="button"
              className={`rounded-full p-1.5 hover:bg-gray-200 cursor-pointer ${
                isChecked ? "stroke-gray-100" : "stroke-gray-800"
              }`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 22.75C6.07 22.75 1.25 17.93 1.25 12C1.25 6.07 6.07 1.25 12 1.25C17.93 1.25 22.75 6.07 22.75 12C22.75 17.93 17.93 22.75 12 22.75ZM12 2.75C6.9 2.75 2.75 6.9 2.75 12C2.75 17.1 6.9 21.25 12 21.25C17.1 21.25 21.25 17.1 21.25 12C21.25 6.9 17.1 2.75 12 2.75Z"
                  fill="#171717"
                />
                <path
                  d="M12 13C11.44 13 11 12.55 11 12C11 11.45 11.45 11 12 11C12.55 11 13 11.45 13 12C13 12.55 12.56 13 12 13Z"
                  fill="#171717"
                />
                <path
                  d="M16 13C15.44 13 15 12.55 15 12C15 11.45 15.45 11 16 11C16.55 11 17 11.45 17 12C17 12.55 16.56 13 16 13Z"
                  fill="#171717"
                />
                <path
                  d="M8 13C7.44 13 7 12.55 7 12C7 11.45 7.45 11 8 11C8.55 11 9 11.45 9 12C9 12.55 8.56 13 8 13Z"
                  fill="#171717"
                />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/doctors")}
              className={`rounded-full p-1.5 hover:bg-gray-200 cursor-pointer ${
                isChecked ? "bg-gray-500" : "bg-gray-300"
              }`}>
              <svg width="20" height="20" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  opacity="0.4"
                  d="M26.5625 11.4371C23.675 6.89961 19.45 4.28711 15 4.28711C12.775 4.28711 10.6125 4.93711 8.6375 6.14961C6.6625 7.37461 4.8875 9.16211 3.4375 11.4371C2.1875 13.3996 2.1875 16.5871 3.4375 18.5496C6.325 23.0996 10.55 25.6996 15 25.6996C17.225 25.6996 19.3875 25.0496 21.3625 23.8371C23.3375 22.6121 25.1125 20.8246 26.5625 18.5496C27.8125 16.5996 27.8125 13.3996 26.5625 11.4371ZM15 20.0496C12.2 20.0496 9.95 17.7871 9.95 14.9996C9.95 12.2121 12.2 9.94961 15 9.94961C17.8 9.94961 20.05 12.2121 20.05 14.9996C20.05 17.7871 17.8 20.0496 15 20.0496Z"
                  fill="currentColor"
                />
                <path
                  d="M15 11.4248C13.0375 11.4248 11.4375 13.0248 11.4375 14.9998C11.4375 16.9623 13.0375 18.5623 15 18.5623C16.9625 18.5623 18.575 16.9623 18.575 14.9998C18.575 13.0373 16.9625 11.4248 15 11.4248Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
