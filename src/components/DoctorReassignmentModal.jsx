import { useState, useMemo, useCallback, useEffect } from "react";
import { useSelector } from "react-redux";

// Components
import Modal from "../UI/Modal";
import Button from "../UI/Button";

// Sub-components
import {
  WarningBanner,
  SearchBar,
  DoctorListItem,
  EmptyDoctorList,
  SelectedDoctorSummary,
} from "../pages/doctors/_components/ReassignmentComponents";

// ====================== MAIN COMPONENT ======================
export default function DoctorReassignmentModal({
  isOpen,
  onClose,
  onConfirm,
  selectedDoctorIds = [],
  isLoading = false,
}) {
  const { doctors = [] } = useSelector((state) => state.admin || {});

  // Local state
  const [selectedReassignDoctor, setSelectedReassignDoctor] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedReassignDoctor("");
      setSearchTerm("");
    }
  }, [isOpen]);

  // ====================== COMPUTED VALUES ======================
  const availableDoctors = useMemo(() => {
    return doctors.filter((doctor) => !selectedDoctorIds.includes(doctor.doctor_id));
  }, [doctors, selectedDoctorIds]);

  const filteredDoctors = useMemo(() => {
    if (!searchTerm.trim()) return availableDoctors;

    const searchLower = searchTerm.toLowerCase();
    return availableDoctors.filter((doctor) => {
      const fullName = `${doctor.name || ""} ${doctor.lastname || ""}`.toLowerCase();
      const specialization = (doctor.specialization || "").toLowerCase();
      const ssn = (doctor.social_security_number || "").toLowerCase();

      return fullName.includes(searchLower) || specialization.includes(searchLower) || ssn.includes(searchTerm);
    });
  }, [availableDoctors, searchTerm]);

  const selectedDoctor = useMemo(() => {
    return doctors.find((d) => d.doctor_id === parseInt(selectedReassignDoctor));
  }, [doctors, selectedReassignDoctor]);

  const selectedDoctorsCount = selectedDoctorIds.length;

  // ====================== HANDLERS ======================
  const handleConfirm = useCallback(() => {
    if (!selectedReassignDoctor) {
      return;
    }

    const reassignId = Number(selectedReassignDoctor);
    if (isNaN(reassignId)) {
      console.error("Invalid reassign doctor ID:", selectedReassignDoctor);
      return;
    }

    onConfirm({
      doctor_ids: selectedDoctorIds.map(Number),
      reassign_to_id: reassignId,
    });
  }, [selectedReassignDoctor, selectedDoctorIds, onConfirm]);

  const handleClose = useCallback(() => {
    setSelectedReassignDoctor("");
    setSearchTerm("");
    onClose();
  }, [onClose]);

  const handleDoctorSelect = useCallback((doctorId) => {
    setSelectedReassignDoctor(String(doctorId));
  }, []);

  // ====================== RENDER ======================
  return (
    <Modal open={isOpen} onClose={handleClose} title="Reassign Doctor Data" size="lg">
      <div className="p-6 space-y-6">
        {/* Warning Message */}
        <WarningBanner selectedCount={selectedDoctorsCount} />

        {/* Search Input */}
        <SearchBar value={searchTerm} onChange={setSearchTerm} />

        {/* Doctor Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Doctor for Data Reassignment</label>
          <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
            {filteredDoctors.length === 0 ? (
              <EmptyDoctorList isSearching={!!searchTerm} hasAvailableDoctors={availableDoctors.length > 0} />
            ) : (
              filteredDoctors.map((doctor) => (
                <DoctorListItem
                  key={doctor.doctor_id}
                  doctor={doctor}
                  isSelected={selectedReassignDoctor === String(doctor.doctor_id)}
                  onSelect={handleDoctorSelect}
                />
              ))
            )}
          </div>
        </div>

        {/* Selected Doctor Summary */}
        {selectedDoctor && <SelectedDoctorSummary doctor={selectedDoctor} />}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button varient="secondary" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            varient="danger"
            onClick={handleConfirm}
            disabled={!selectedReassignDoctor || isLoading}
            className="bg-red-600 hover:bg-red-700 text-white min-w-[200px]">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              `Reassign & Delete ${selectedDoctorsCount} Doctor${selectedDoctorsCount > 1 ? "s" : ""}`
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
