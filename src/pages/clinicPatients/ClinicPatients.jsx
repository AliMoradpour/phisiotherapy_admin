import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

// Components
import SkeletonLoader from "../../UI/SkeletonLoader";
import DashedHr from "../../UI/DashedHr";
import ClinicPatientRow from "./_components/ClinicPatientRow";

// Redux
import {
  fetchClinicPatients,
  fetchAllDoctors,
} from "../../redux/slices/adminSlice";
import TableHeader from "./_components/TableHeader";
import StatCards from "./_components/StatCards";

// ====================== SUB COMPONENTS ======================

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
  const [sortOrder, setSortOrder] = useState(""); // "" | "asc" | "desc"

  // Fetch data ONLY ONCE on mount
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
      dispatch(fetchClinicPatients());
    }
  }, [dispatch, role]);

  // Client-side filtering and sorting (NO API calls)
  const filteredPatients = useMemo(() => {
    let filtered = [...clinicPatients];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((patient) => {
        return (
          `${patient.name} ${patient.lastname}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          patient.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.date_of_birth?.includes(searchTerm)
        );
      });
    }

    // Filter by selected doctor
    if (selectedDoctor) {
      filtered = filtered.filter((patient) =>
        patient.doctor_name.toLowerCase().includes(selectedDoctor.toLowerCase())
      );
    }

    // Sort by reports
    if (sortOrder === "asc") {
      filtered.sort((a, b) => (a.total_reports || 0) - (b.total_reports || 0));
    } else if (sortOrder === "desc") {
      filtered.sort((a, b) => (b.total_reports || 0) - (a.total_reports || 0));
    }

    return filtered;
  }, [clinicPatients, searchTerm, selectedDoctor, sortOrder]);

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
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by patient name, doctor, or date of birth..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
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

        {/* Doctor Filter */}
        <div className="w-64">
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">All Doctors</option>
            {doctors.map((doc) => (
              <option key={doc.doctor_id} value={`${doc.name} ${doc.lastname}`}>
                Dr. {doc.name} {doc.lastname}
              </option>
            ))}
          </select>
        </div>

        {/* Sort by Reports */}
        <div className="w-64">
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">Sort by Reports</option>
            <option value="asc">Reports: Low to High</option>
            <option value="desc">Reports: High to Low</option>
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
            <ClinicPatientRow key={patient.patient_id} patient={patient} />
          ))
        ) : (
          <EmptyState searchTerm={searchTerm} selectedDoctor={selectedDoctor} />
        )}
      </div>
    </section>
  );
}