import { useSelector } from "react-redux";
import { useDoctorPage, usePatientPage } from "../hooks/useLocationPage";

export default function TableTitle() {
  const isDoctorPage = useDoctorPage();

  const { error, currentUser } = useSelector((state) => state.user);

  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 opacity-60 px-2 rounded-lg uppercase text-black text-xs font-medium">
      {/* Checkbox space - 1 column */}
      <div className="col-span-1"></div>

      {/* Info - 4 columns */}
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-10 h-10 flex-shrink-0"></div>
        <p>{currentUser.role == "admin" ? "Doctor" : "Patient"} Info</p>
      </div>

      {currentUser?.role === "admin" ? (
        <>
          {/* Devices - 1 column */}
          <div className="col-span-1 flex justify-center">
            <p>Devices</p>
          </div>

          {/* Patients - 1 column */}
          <div className="col-span-1 flex justify-center">
            <p>Patients</p>
          </div>
        </>
      ) : (
        <>
          {/* Appoinment Status */}
          <div className="col-span-2">Appoinment Situation</div>
        </>
      )}

      {/* Canceled Patients - 2 columns (conditional) */}
      {currentUser?.role === "admin" && isDoctorPage && (
        <div className="col-span-2 flex justify-center">
          <p>Canceled</p>
        </div>
      )}

      {currentUser?.role === "admin" ? (
        <>
          {/* Usage - 2 columns (4 when not on doctors page) */}
          <div className={`${isDoctorPage ? "col-span-2" : "col-span-4"} flex justify-center`}>
            <p>Usage %</p>
          </div>
        </>
      ) : (
        <>
          <div className="col-span-4 flex justify-center">
            <p>Pain</p>
          </div>
        </>
      )}

      {/* Action space - 1 column */}
      <div className="col-span-1"></div>
    </div>
  );
}
