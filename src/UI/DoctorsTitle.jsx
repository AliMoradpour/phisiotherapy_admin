import { useLocation } from "react-router-dom";

export default function DoctorsTitle() {
  const location = useLocation();
  const isInDoctorsPage = location.pathname === "/doctors";
  
  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 opacity-60 px-2 rounded-lg text-black text-xs font-medium">
      
      {/* Checkbox space - 1 column */}
      <div className="col-span-1"></div>

      {/* Doctor Info - 4 columns */}
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-10 h-10 flex-shrink-0"></div>
        <p>Doctor Info</p>
      </div>

      {/* Devices - 1 column */}
      <div className="col-span-1 flex justify-center">
        <p>Devices</p>
      </div>

      {/* Patients - 1 column */}
      <div className="col-span-1 flex justify-center">
        <p>Patients</p>
      </div>

      {/* Canceled Patients - 2 columns (conditional) */}
      {isInDoctorsPage && (
        <div className="col-span-2 flex justify-center">
          <p>Canceled</p>
        </div>
      )}

      {/* Usage - 2 columns (4 when not on doctors page) */}
      <div className={`${isInDoctorsPage ? 'col-span-2' : 'col-span-4'} flex justify-center`}>
        <p>Usage %</p>
      </div>

      {/* Action space - 1 column */}
      <div className="col-span-1"></div>
    </div>
  );
}