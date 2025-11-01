import { useSelector } from "react-redux";
import { useDoctorPage } from "../hooks/useLocationPage";

export default function TableTitle() {
  const isDoctorPage = useDoctorPage();
  const { role } = useSelector((state) => state.auth);

  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 opacity-60 px-2 rounded-lg uppercase text-black text-xs font-medium">
      {/* Checkbox - 1 column */}
      <div className="col-span-1"></div>

      {role === "admin" ? (
        <>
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
          {isDoctorPage && (
            <div className="col-span-2 flex justify-center">
              <p>Canceled</p>
            </div>
          )}

          {/* Usage - 2 columns (4 when not on doctors page) */}
          <div
            className={`${
              isDoctorPage ? "col-span-2" : "col-span-5"
            } flex justify-center`}
          >
            <p>Usage %</p>
          </div>
        </>
      ) : (
        <>
          {/* Patient Info - 10 columns */}
          <div className="col-span-10 flex items-center gap-3">
            <div className="w-10 h-10 flex-shrink-0"></div>
            <p>Patient Info</p>
          </div>
        </>
      )}

      {/* Action - 1 column */}
      {role === "admin" ? (
        <>
          {isDoctorPage && (
            <div className="col-span-1 flex justify-center">
              <p>Action</p>
            </div>
          )}
        </>
      ) : (
        <div className="col-span-1 flex justify-center">
          <p>Action</p>
        </div>
      )}
    </div>
  );
}
