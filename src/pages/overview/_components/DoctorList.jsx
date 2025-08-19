import Doctor from "../../../components/Doctor";
import { useState } from "react";
import { doctors } from "../../../constant/index";

export default function DoctorList() {
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId) ? prev.filter((id) => id !== doctorId) : [...prev, doctorId]
    );
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 rounded-lg">
      <div className="space-y-2 p-4 pb-20">
        {doctors && doctors.length > 0 ? (
          doctors.map((doc) => (
            <Doctor
              key={doc.id}
              name={doc.name}
              device={8}
              patient={150}
              usage={25}
              canceledPatient={25}
              isChecked={selectedDoctorIds.includes(doc.id)}
              handleCheck={() => handleDoctorCheck(doc.id)}
              docUrl={`/doctors/${doc.name.replace(" ", "-")}`}
            />
          ))
        ) : (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <p>There is No Doctor Available!</p>
          </div>
        )}
      </div>
    </div>
  );
}
