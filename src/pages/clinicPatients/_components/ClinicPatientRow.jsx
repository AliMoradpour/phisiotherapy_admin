export default function ClinicPatientRow({ patient }) {
  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 py-3 px-2 rounded-lg transition-colors bg-white text-black hover:bg-gray-100 cursor-pointer">
      {/* Profile & Name - col-span-4 */}
      <div className="col-span-4 flex items-center gap-3">
        <img
          src={patient.profile_image || "/assets/patient.png"}
          alt={`${patient.name} ${patient.lastname}`}
          className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
        />
        <div>
          <p className="text-sm font-bold truncate">
            {patient.name} {patient.lastname}
          </p>
          <p className="text-xs text-gray-500">{patient.date_of_birth}</p>
        </div>
      </div>

      {/* Gender - col-span-2 */}
      <div className="col-span-2">
        <p className="text-sm capitalize">{patient.gender}</p>
      </div>

      {/* Doctor Name - col-span-3 */}
      <div className="col-span-3">
        <p className="text-sm font-medium text-gray-700">
          Dr. {patient.doctor_name}
        </p>
      </div>

      {/* Total Reports - col-span-3 */}
      <div className="col-span-3 flex items-center justify-center gap-1">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M21 7v10c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V7c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeMiterlimit="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14.5 4.5v2c0 1.1.9 2 2 2h2M8 13h4M8 17h8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeMiterlimit="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="font-bold text-sm">{patient.total_reports || 0}</p>
      </div>
    </div>
  );
}
