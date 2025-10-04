
// ====================== SUB COMPONENTS ======================
export const WarningBanner = ({ selectedCount }) => (
  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
    <div className="flex items-start">
      <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
      <div className="flex-1">
        <h3 className="text-sm font-medium text-yellow-800">Data Reassignment Required</h3>
        <p className="text-sm text-yellow-700 mt-1">
          Before deleting {selectedCount} doctor{selectedCount > 1 ? "s" : ""}, their patient data, appointments, and
          records must be reassigned to another doctor.
        </p>
      </div>
    </div>
  </div>
);

export const SearchBar = ({ value, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">Search for Doctor to Reassign Data To</label>
    <input
      type="text"
      placeholder="Search by name, specialization, or SSN..."
      className="w-full p-3 border border-gray-300 rounded-lg outline-none text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 duration-150"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export const DoctorListItem = ({ doctor, isSelected, onSelect }) => (
  <label className="flex items-center p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors">
    <input
      type="radio"
      name="reassignDoctor"
      value={doctor.doctor_id}
      checked={isSelected}
      onChange={() => onSelect(doctor.doctor_id)}
      className="mr-3 text-blue-600 focus:ring-blue-500 cursor-pointer"
    />
    <div className="flex-1">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">
          Dr. {doctor.name} {doctor.lastname}
        </h4>
        <span className="text-xs text-gray-500">ID: {doctor.doctor_id}</span>
      </div>
      <div className="flex items-center gap-4 mt-1">
        <p className="text-xs text-gray-600">{doctor.specialization}</p>
        <p className="text-xs text-gray-500">Patients: {doctor.patients_count || 0}</p>
        <p className="text-xs text-gray-500">SSN: {doctor.social_security_number}</p>
      </div>
    </div>
  </label>
);

export const EmptyDoctorList = ({ isSearching, hasAvailableDoctors }) => (
  <div className="p-4 text-center text-gray-500">
    {!hasAvailableDoctors ? (
      <div className="py-8">
        <svg
          className="w-16 h-16 mx-auto mb-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
        <p className="text-sm">No doctors available for reassignment</p>
      </div>
    ) : (
      <p className="py-4 text-sm">No doctors found matching your search</p>
    )}
  </div>
);

export const SelectedDoctorSummary = ({ doctor }) => (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
    <h4 className="text-sm font-medium text-blue-800 mb-2">Data will be reassigned to:</h4>
    <div className="text-sm text-blue-700">
      <p>
        <strong>
          Dr. {doctor.name} {doctor.lastname}
        </strong>
      </p>
      <p>Specialization: {doctor.specialization}</p>
      <p>Current Patients: {doctor.patients_count || 0}</p>
    </div>
  </div>
);