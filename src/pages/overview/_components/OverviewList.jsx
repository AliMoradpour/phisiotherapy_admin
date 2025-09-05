import Doctor from "../../../components/Doctor";
import Patient from "../../../components/Patient";
import { useState } from "react";
import { patients } from "../../../constant/index";
import { useSelector } from "react-redux";

export default function OverviewList() {
  const { role } = useSelector((state) => state.user);
  const { doctors } = useSelector((state) => state.doctor);
  console.log(doctors);
  

  const [selectedIds, setSelectedIds] = useState([]);

  const handleCheck = (id) => {
    setSelectedIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (role === "admin") {
    return (
      <AdminList 
        selectedIds={selectedIds} 
        doctors={doctors} 
        handleCheck={handleCheck}
      />
    );
  }
  
  if (role === "doctor") {
    return (
      <DoctorList 
        selectedIds={selectedIds} 
        patients={patients} 
        handleCheck={handleCheck}
      />
    );
  }
  
  return (
    <div className="flex items-center justify-center h-32 text-gray-500">
      <p>There is No {role} Available!</p>
    </div>
  );
}

const AdminList = ({ selectedIds, doctors, handleCheck }) => {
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
              isChecked={selectedIds.includes(doc.id)}
              handleCheck={() => handleCheck(doc.id)}
              docUrl={`/doctors/${doc.name.replace(" ", "-")}`}
            />
          ))
        ) : (
          <p className="text-center text-gray-500">No doctors available</p>
        )}
      </div>
    </div>
  );
};

const DoctorList = ({ selectedIds, patients, handleCheck }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 rounded-lg">
      <div className="space-y-2 p-4 pb-20">
        {patients && patients.length > 0 ? (
          patients.map((pat) => (
            <Patient
              key={pat.id}
              name={pat.name}
              imgSrc={pat.imgSrc}
              isCanceled={pat.isCanceled}
              lastApp={pat.lastAppoinment}
              age={pat.age}
              location={pat.location}
              pain={pat.pain}
              isChecked={selectedIds.includes(pat.id)}
              handleCheck={() => handleCheck(pat.id)}
              patUrl={`/patients/${pat.name.replace(" ", "-")}`}
            />
          ))
        ) : (
          <p className="text-center text-gray-500">No patients available</p>
        )}
      </div>
    </div>
  );
};