import Doctor from "../../../components/Doctor";
import Patient from "../../../components/Patient";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchAllDoctors } from "../../../redux/slices/adminSlice";
import { fetchAllPatients } from "../../../redux/slices/doctorSlice";
import SkeletonLoader from "../../../UI/SkeletonLoader";

export default function OverviewList() {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const { doctors, isLoading, error } = useSelector((state) => state.admin);
  const {
    patients,
    isLoading: patientsLoading,
    error: patientsError,
  } = useSelector((state) => state.doctor);

  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
    } else {
      dispatch(fetchAllPatients());
    }
  }, [dispatch, role]);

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
        loading={isLoading}
        error={error}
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
        loading={patientsLoading}
        error={patientsError}
      />
    );
  }

  return (
    <div className="flex items-center justify-center h-32 text-gray-500">
      <p>There is No {role} Available!</p>
    </div>
  );
}

const AdminList = ({ selectedIds, doctors, loading, error, handleCheck }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-black/3 rounded-lg">
      <div className="space-y-2 p-4">
        {loading ? (
          <div className="py-8">
            <SkeletonLoader variant="list" count={doctors.length} />
          </div>
        ) : error ? (
          <p className="text-center text-red-500">
            Error: {error.message || "An unknown error occurred"}
          </p>
        ) : doctors && doctors.length > 0 ? (
          doctors.map((doc) => {
            return (
              <Doctor
                key={doc.doctor_id}
                name={doc.name + " " + doc.lastname}
                profile={doc.profile_photo}
                devices={doc.device_ids}
                patient={doc.patients_count || 0}
                usage={
                  doc.allocated_minutes > 0
                    ? (
                        (doc.used_minutes / doc.allocated_minutes) *
                        100
                      ).toFixed(1)
                    : 0
                }
                canceledPatient={doc.canceledPatient || 0}
                isChecked={selectedIds.includes(doc.doctor_id)}
                handleCheck={() => handleCheck(doc.doctor_id)}
                docUrl={`/doctors/${doc.doctor_id}`}
              />
            );
          })
        ) : (
          <p className="text-center text-gray-500">No doctors available</p>
        )}
      </div>
    </div>
  );
};

const DoctorList = ({ selectedIds, patients, loading, error, handleCheck }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-black/3 rounded-lg">
      <div className="space-y-2 p-4">
        {loading ? (
          <div>
            <SkeletonLoader variant="list" count={patients.length} />
          </div>
        ) : error ? (
          <p className="text-center text-red-500">
            Error: {error.message || "An unknown error occurred"}
          </p>
        ) : patients && patients.length > 0 ? (
          patients.map((pat) => {
            return (
              <Patient
                key={pat.patient_id}
                id={pat.patient_id}
                name={pat.name + " " + pat.lastname}
                imgSrc={pat.profile_image}
                isCanceled={pat.isCanceled}
                lastApp={pat.lastAppoinment}
                age={pat.age}
                location={pat.location}
                pain={pat.pain}
                isChecked={selectedIds.includes(pat.patient_id)}
                handleCheck={() => handleCheck(pat.patient_id)}
                patUrl={`/patients/${pat.patient_id}`}
              />
            );
          })
        ) : (
          <p className="text-center text-gray-500">No patients available</p>
        )}
      </div>
    </div>
  );
};
