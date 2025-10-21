import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

// Components
import SkeletonLoader from "../UI/SkeletonLoader";
import DashedHr from "../UI/DashedHr";

// Redux
import {
  fetchClinicPatients,
  fetchAllDoctors,
} from "../redux/slices/adminSlice";

// Utils
import fixProfilePhoto from "../utils/fixProfilePhoto";

// ====================== SUB COMPONENTS ======================

const PatientRow = ({ patient }) => {
  const profileSrc = fixProfilePhoto(patient.profile_image);

  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 py-3 px-2 rounded-lg transition-colors bg-white text-black hover:bg-gray-50">
      {/* Profile & Name */}
      <div className="col-span-4 flex items-center gap-3">
        <img
          src={profileSrc}
          alt={`${patient.name} ${patient.lastname}`}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div>
          <p className="text-sm font-bold truncate">
            {patient.name} {patient.lastname}
          </p>
          <p className="text-xs text-gray-500">{patient.date_of_birth}</p>
        </div>
      </div>

      {/* Gender */}
      <div className="col-span-2">
        <p className="text-sm capitalize">{patient.gender}</p>
      </div>

      {/* Doctor Name */}
      <div className="col-span-3">
        <p className="text-sm font-medium text-gray-700">
          Dr. {patient.doctor_name}
        </p>
      </div>

      {/* Total Reports */}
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
        <p className="font-bold text-sm">{patient.total_reports}</p>
      </div>
    </div>
  );
};

const TableHeader = () => (
  <div className="w-full grid grid-cols-12 items-center gap-4 py-2 px-2 border-b border-gray-200">
    <div className="col-span-4 text-xs font-semibold text-gray-600 uppercase">
      Patient
    </div>
    <div className="col-span-2 text-xs font-semibold text-gray-600 uppercase">
      Gender
    </div>
    <div className="col-span-3 text-xs font-semibold text-gray-600 uppercase">
      Doctor
    </div>
    <div className="col-span-3 text-xs font-semibold text-gray-600 uppercase text-center">
      Reports
    </div>
  </div>
);

const LoadingState = () => (
  <div className="py-8">
    <SkeletonLoader variant="list" count={7} />
  </div>
);

const ErrorState = ({ message }) => (
  <div className="flex items-center justify-center py-12">
    <div className="text-red-500 text-center">
      <svg
        className="w-12 h-12 mx-auto mb-2"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <p>{message}</p>
    </div>
  </div>
);

const EmptyState = ({ searchTerm, selectedDoctor }) => (
  <div className="text-center py-12 text-gray-500">
    <svg
      className="w-16 h-16 mx-auto mb-4 text-gray-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      />
    </svg>
    <p className="text-lg font-medium">
      {searchTerm || selectedDoctor
        ? `No patients found ${searchTerm ? `matching "${searchTerm}"` : ""} ${
            selectedDoctor ? `for ${selectedDoctor}` : ""
          }`
        : "No patients available"}
    </p>
    {!searchTerm && !selectedDoctor && (
      <p className="text-sm mt-2">
        Patients will appear here once doctors add them
      </p>
    )}
  </div>
);

const StatCards = ({ patients }) => {
  const totalPatients = patients.length;
  const totalReports = patients.reduce(
    (sum, patient) => sum + (patient.total_reports || 0),
    0
  );
  const doctorsWithPatients = new Set(patients.map((p) => p.doctor_name)).size;
  const avgReportsPerPatient =
    totalPatients > 0 ? (totalReports / totalPatients).toFixed(1) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Patients</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {totalPatients}
            </p>
          </div>
          <div className="bg-blue-100 rounded-full p-3">
            <svg
              className="w-6 h-6 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Reports</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {totalReports}
            </p>
          </div>
          <div className="bg-green-100 rounded-full p-3">
            <svg
              className="w-6 h-6 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Active Doctors</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {doctorsWithPatients}
            </p>
          </div>
          <div className="bg-purple-100 rounded-full p-3">
            <svg
              className="w-6 h-6 text-purple-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Avg Reports/Patient</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {avgReportsPerPatient}
            </p>
          </div>
          <div className="bg-orange-100 rounded-full p-3">
            <svg
              className="w-6 h-6 text-orange-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

// ====================== MAIN COMPONENT ======================

export default function ClinicPatients() {
  const dispatch = useDispatch();

  const {
    clinicPatients = [],
    doctors = [],
    clinicPatientsLoading,
    clinicPatientsError,
  } = useSelector((state) => state.admin);
  const { role } = useSelector((state) => state.auth);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");

  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
      dispatch(fetchClinicPatients());
    }
  }, [dispatch, role]);

  const filteredPatients = useMemo(() => {
    return clinicPatients.filter((patient) => {
      const matchesSearch =
        !searchTerm ||
        `${patient.name} ${patient.lastname}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        patient.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.date_of_birth?.includes(searchTerm);

      const matchesDoctor =
        !selectedDoctor ||
        patient.doctor_name
          .toLowerCase()
          .includes(selectedDoctor.toLowerCase());

      return matchesSearch && matchesDoctor;
    });
  }, [clinicPatients, searchTerm, selectedDoctor]);

  const handleDoctorFilterChange = (doctorName) => {
    setSelectedDoctor(doctorName);
    if (doctorName) {
      dispatch(fetchClinicPatients(doctorName));
    } else {
      dispatch(fetchClinicPatients());
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedDoctor("");
    dispatch(fetchClinicPatients());
  };

  // Permission check
  if (role !== "admin") {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <p className="text-gray-500 text-lg font-medium">Access Denied</p>
          <p className="text-gray-400 text-sm mt-2">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section
      className="px-8 h-full flex flex-col overflow-hidden"
      style={{ height: "calc(100vh - 80px)" }}
    >
      {/* Statistics Cards */}
      {!clinicPatientsLoading && !clinicPatientsError && (
        <StatCards patients={filteredPatients} />
      )}

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <div className="flex-1">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by patient name, doctor, or date of birth..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        <div className="w-64">
          <select
            value={selectedDoctor}
            onChange={(e) => handleDoctorFilterChange(e.target.value)}
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none"
          >
            <option value="">All Doctors</option>
            {doctors.map((doc) => (
              <option key={doc.doctor_id} value={`${doc.name} ${doc.lastname}`}>
                Dr. {doc.name} {doc.lastname}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DashedHr className="my-4" />
      <TableHeader />

      {/* Patient List */}
      <div className="flex-1 overflow-y-auto">
        {clinicPatientsLoading ? (
          <LoadingState />
        ) : clinicPatientsError ? (
          <ErrorState message={clinicPatientsError} />
        ) : filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <PatientRow key={patient.patient_id} patient={patient} />
          ))
        ) : (
          <EmptyState searchTerm={searchTerm} selectedDoctor={selectedDoctor} />
        )}
      </div>
    </section>
  );
}
