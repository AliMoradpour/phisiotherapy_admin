import { useNavigate } from "react-router-dom";

export default function DoctorsTitle() {
  const navigate = useNavigate();
  const isInDoctorsPage = navigate.pathname === "/doctors";
  
  return (
    <div className="w-full flex items-center justify-between my-2 opacity-60 px-2 rounded-lg text-black text-xs font-medium">
      <div className="flex gap-8">
        <div className="w-3.5"></div>
        <div className="flex items-center gap-4">
          <div className="w-10"></div>
          <p>Info</p>
        </div>
      </div>

      <div className="flex">
        <p>Devices</p>
      </div>

      <div className="flex">
        <p>Patients</p>
      </div>

      {/* Conditional canceled patients column */}
      {isInDoctorsPage && (
        <div className="flex">
          <p>Canceled</p>
        </div>
      )}

      <div className="flex">
        <p>Usage %</p>
      </div>

      <div>{/* Space for button */}</div>
    </div>
  );
}