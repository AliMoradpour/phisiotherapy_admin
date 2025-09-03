import { usePatientPage } from "../hooks/useLocationPage";

export default function PatientsTitle() {
  const isPatientPage = usePatientPage();

  return (
    <div className="w-full grid grid-cols-10 items-center gap-4 my-2 opacity-60 px-2 rounded-lg uppercase text-black text-xs font-medium">
      {/* Checkbox space - 1 column */}
      <div className="col-span-1"></div>

      {/* Patient Info - 4 columns */}
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-10 h-10 flex-shrink-0"></div>
        <p>Patient Info</p>
      </div>

      {/* Devices - 1 column */}
      <div className="col-span-1 flex justify-center">
        <p>Devices</p>
      </div>

      {/* Usage - 2 columns */}
      <div className="col-span-2 flex justify-center">
        <p>Usage %</p>
      </div>

      {/* Action space - 1 column */}
      <div className="col-span-1"></div>
    </div>
  );
}