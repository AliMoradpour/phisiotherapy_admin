import Doctor from "../../../components/Doctor";
import Patient from "../../../components/Patient";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchAllDoctors } from "../../../redux/slices/adminSlice";
import { patients } from "../../../constant/index"; // Assuming this still exists for the patient list

export default function OverviewList() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const { doctors, isLoading, error } = useSelector((state) => state.admin);

  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
    }
  }, [dispatch, role]);

  const handleCheck = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };
  if (role === "admin") {
    return (
      <AdminList
        selectedIds={selectedIds}
        doctors={doctors}
        loading={isLoading}
        error={error}
        handleCheck={handleCheck}
      />
    );
  }

  if (role === "doctor") {
    // Note: The patient data is still using the mock data.
    return <DoctorList selectedIds={selectedIds} patients={patients} handleCheck={handleCheck} />;
  }

  return (
    <div className="flex items-center justify-center h-32 text-gray-500">
      <p>There is No {role} Available!</p>
    </div>
  );
}

const AdminList = ({ selectedIds, doctors, loading, error, handleCheck }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 rounded-lg">
      <div className="space-y-2 p-4 pb-20">
        {loading ? (
          <p className="text-center text-gray-500">Loading doctors...</p>
        ) : error ? (
          <p className="text-center text-red-500">Error: {error.message || "An unknown error occurred"}</p>
        ) : doctors && doctors.length > 0 ? (
          doctors.map((doc) => (
            <Doctor
              key={doc.doctor_id}
              name={doc.name + " " + doc.lastname}
              // profile={doc.profile_photo}
              device={doc.device_ids.length || 0}
              patient={doc.patients_count || 0}
              usage={doc.allocated_minutes > 0 ? ((doc.used_minutes / doc.allocated_minutes) * 100).toFixed(1) : 0}
              canceledPatient={doc.canceledPatient || 0}
              isChecked={selectedIds.includes(doc.doctor_id)}
              handleCheck={() => handleCheck(doc.doctor_id)}
              docUrl={`/doctors/${doc.doctor_id}`}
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
