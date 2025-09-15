import { useState, useMemo } from "react";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import { useSelector } from "react-redux";

export default function DoctorReassignmentModal({
  isOpen,
  onClose,
  onConfirm,
  selectedDoctorIds,
  isLoading,
}) {
  const { doctors = [] } = useSelector((state) => state.admin || {});
  const [selectedReassignDoctor, setSelectedReassignDoctor] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Get doctors that can be reassigned to (exclude selected doctors)
  const availableDoctors = useMemo(() => {
    return doctors.filter(
      (doctor) => !selectedDoctorIds.includes(doctor.doctor_id)
    );
  }, [doctors, selectedDoctorIds]);

  // Filter doctors based on search term
  const filteredDoctors = useMemo(() => {
    if (!searchTerm) return availableDoctors;

    const searchLower = searchTerm.toLowerCase();
    return availableDoctors.filter((doctor) => {
      const fullName = `${doctor.name || ""} ${doctor.lastname || ""}`.toLowerCase();
      return (
        fullName.includes(searchLower) ||
        (doctor.specialization &&
          doctor.specialization.toLowerCase().includes(searchLower)) ||
        (doctor.social_security_number &&
          doctor.social_security_number.includes(searchTerm))
      );
    });
  }, [availableDoctors, searchTerm]);

  const handleConfirm = () => {
    if (!selectedReassignDoctor) return;

    const reassignId = Number(selectedReassignDoctor);
    if (isNaN(reassignId)) {
      console.error("Invalid reassign doctor ID:", selectedReassignDoctor);
      return;
    }

    onConfirm({
      doctor_ids: selectedDoctorIds.map(Number),
      reassign_to_id: reassignId,
    });
  };

  const handleClose = () => {
    setSelectedReassignDoctor("");
    setSearchTerm("");
    onClose();
  };

  const selectedDoctorsCount = selectedDoctorIds.length;
  const selectedDoctor = doctors.find(
    (d) => d.doctor_id === parseInt(selectedReassignDoctor)
  );

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Reassign Doctor Data"
      size="lg"
    >
      <div className="p-6 space-y-6">
        {/* Warning Message */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg
              className="w-5 h-5 text-yellow-600 mt-0.5 mr-3"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Data Reassignment Required
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                Before deleting {selectedDoctorsCount} doctor
                {selectedDoctorsCount > 1 ? "s" : ""}, their patient data,
                appointments, and records must be reassigned to another doctor.
              </p>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search for Doctor to Reassign Data To
          </label>
          <input
            type="text"
            placeholder="Search by name, specialization, or SSN..."
            className="w-full p-3 border border-gray-300 rounded-lg outline-none text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 duration-150"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Doctor Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Doctor for Data Reassignment
          </label>
          <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
            {filteredDoctors.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                {availableDoctors.length === 0
                  ? "No doctors available for reassignment"
                  : "No doctors found matching your search"}
              </div>
            ) : (
              filteredDoctors.map((doctor) => (
                <label
                  key={doctor.doctor_id}
                  className="flex items-center p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="radio"
                    name="reassignDoctor"
                    value={doctor.doctor_id}
                    checked={
                      selectedReassignDoctor ===
                      String(doctor.doctor_id ?? "")
                    }
                    onChange={(e) => setSelectedReassignDoctor(e.target.value)}
                    className="mr-3 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-900">
                        Dr. {doctor.name} {doctor.lastname}
                      </h4>
                      <span className="text-xs text-gray-500">
                        ID: {doctor.doctor_id}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <p className="text-xs text-gray-600">
                        {doctor.specialization}
                      </p>
                      <p className="text-xs text-gray-500">
                        Patients: {doctor.patients_count || 0}
                      </p>
                      <p className="text-xs text-gray-500">
                        SSN: {doctor.social_security_number}
                      </p>
                    </div>
                  </div>
                </label>
              ))
            )}
          </div>
        </div>

        {/* Selected Doctor Summary */}
        {selectedDoctor && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Data will be reassigned to:
            </h4>
            <div className="text-sm text-blue-700">
              <p>
                <strong>
                  Dr. {selectedDoctor.name} {selectedDoctor.lastname}
                </strong>
              </p>
              <p>Specialization: {selectedDoctor.specialization}</p>
              <p>Current Patients: {selectedDoctor.patients_count || 0}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button varient="secondary" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            varient="danger"
            onClick={handleConfirm}
            disabled={!selectedReassignDoctor || isLoading}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isLoading
              ? "Processing..."
              : `Reassign & Delete ${selectedDoctorsCount} Doctor${
                  selectedDoctorsCount > 1 ? "s" : ""
                }`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
