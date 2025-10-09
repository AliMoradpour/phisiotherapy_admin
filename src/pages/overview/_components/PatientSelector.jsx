import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import LoadingSpinner from "../../../UI/LoadingSpinner";
import { fetchAllPatients } from "../../../redux/slices/doctorSlice";
import fixProfilePhoto from "../../../utils/fixProfilePhoto";

export default function PatientSelector({ value, onChange, error }) {
  const dispatch = useDispatch();
  const { patients, isLoading } = useSelector((state) => state.doctor);

  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch patients on mount
  useEffect(() => {
    dispatch(fetchAllPatients());
  }, [dispatch]);

  // Filter patients based on search
  const filteredPatients =
    patients?.filter((patient) => {
      const fullName = `${patient.name} ${patient.lastname}`.toLowerCase();
      const search = searchTerm.toLowerCase();
      return (
        fullName.includes(search) ||
        patient.patient_id.toString().includes(search) ||
        patient.email?.toLowerCase().includes(search) ||
        patient.phone?.includes(search)
      );
    }) || [];

  // Get selected patient - FIXED: use patient_id instead of id
  const selectedPatient = patients?.find((p) => p.patient_id == value);

  const handleSelect = (patient) => {
    onChange(patient.patient_id); // FIXED: use patient_id
    setSearchTerm("");
    setIsExpanded(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setSearchTerm("");
  };

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      setSearchTerm("");
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Patient <span className="text-red-500">*</span>
      </label>

      {/* Selected Patient Display / Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        className={`w-full px-4 py-3 text-left border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-blue-400 ${
          error ? "border-red-500" : "border-gray-300"
        } ${selectedPatient ? "bg-white" : "bg-gray-50"} ${
          isExpanded ? "ring-2 ring-blue-500 border-blue-500 rounded-b-none" : ""
        }`}>
        {selectedPatient ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-1">
              {/* Patient Avatar */}
              <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center flex-shrink-0">
                {selectedPatient.profile_image ? (
                  <img
                    src={fixProfilePhoto(selectedPatient.profile_image)}
                    alt={`${selectedPatient.name} ${selectedPatient.lastname}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-blue-600 font-semibold text-sm">
                    {selectedPatient.name?.charAt(0)}
                    {selectedPatient.lastname?.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">
                  {selectedPatient.name} {selectedPatient.lastname}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  ID: {selectedPatient.patient_id}
                  {selectedPatient.email && ` • ${selectedPatient.email}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Clear button - CHANGED FROM button TO div */}
              <div
                onClick={handleClear}
                className="p-1 hover:bg-red-100 rounded-full transition-colors cursor-pointer"
                title="Clear selection"
                role="button"
                tabIndex={0}>
                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              {/* Chevron */}
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <span className="text-gray-500">Select a patient...</span>
            </div>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        )}
      </button>

      {error && !isExpanded && <p className="mt-1 text-sm text-red-500">{error}</p>}

      {/* Expanded Panel (Inline) */}
      {isExpanded && (
        <div className="border border-t-0 border-gray-300 rounded-b-lg shadow-lg bg-white">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200 bg-gray-50">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                autoFocus
              />
            </div>
          </div>

          {/* Patient List */}
          <div className="max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner variant="spinner" size="sm" color="primary" />
              </div>
            ) : filteredPatients.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {filteredPatients.map((patient) => {
                  const isSelected = patient.patient_id == value; // FIXED: use patient_id
                  return (
                    <li key={patient.patient_id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(patient)}
                        className={`w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center space-x-3 group ${
                          isSelected ? "bg-blue-50" : ""
                        }`}>
                        {/* Avatar */}
                        <div
                          className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 ${
                            isSelected ? "bg-blue-600" : "bg-gray-200 group-hover:bg-blue-100"
                          }`}>
                          {patient.profile_image ? (
                            <img
                              src={fixProfilePhoto(patient.profile_image)}
                              alt={`${patient.name} ${patient.lastname}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span
                              className={`font-semibold text-sm ${
                                isSelected ? "text-white" : "text-gray-600 group-hover:text-blue-600"
                              }`}>
                              {patient.name?.charAt(0)}
                              {patient.lastname?.charAt(0)}
                            </span>
                          )}
                        </div>

                        {/* Patient Info */}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">
                            {patient.name} {patient.lastname}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            ID: {patient.patient_id}
                            {patient.email && ` • ${patient.email}`}
                          </p>
                          {patient.phone && <p className="text-xs text-gray-400 truncate">{patient.phone}</p>}
                        </div>

                        {/* Selected Checkmark */}
                        {isSelected && (
                          <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-4 py-8 text-center">
                <svg
                  className="mx-auto w-12 h-12 text-gray-300 mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <p className="text-sm font-medium text-gray-900">No patients found</p>
                <p className="text-xs text-gray-500 mt-1">
                  {searchTerm ? "Try a different search" : "No patients available"}
                </p>
              </div>
            )}
          </div>

          {/* Footer with count */}
          {!isLoading && filteredPatients.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-500 text-center">
                {filteredPatients.length} patient{filteredPatients.length !== 1 ? "s" : ""} found
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
