import { useState, useMemo, useCallback } from "react";
import { toast } from "react-toastify";

// Components
import Button from "../UI/Button";
import Drawer from "../UI/Drawer";

// Sub-components
import {
  DeleteButton,
  SearchInput,
  LimitSelector,
  FilterButton,
} from "../pages/doctors/_components/TopMenuComponents";

// Hooks
import { useDoctorPage, usePatientPage } from "../hooks/useLocationPage";

// Constants
import { specialtyOptions, availabilityOptions, experienceOptions } from "../constant";

// ====================== CONSTANTS ======================
const SELECT_OPTIONS = [
  { value: 100, label: "Last 100" },
  { value: 80, label: "Last 80" },
  { value: 50, label: "Last 50" },
  { value: 25, label: "Last 25" },
];

// ====================== MAIN COMPONENT ======================
export default function TopMenu({
  selectedCount = 0,
  selectedItems = [],
  searchTerm = "",
  setSearchTerm,
  onDeleteClick,
  setLimitCount,
  limitCount,
  role,
}) {
  const isDoctorPage = useDoctorPage();
  const isPatientPage = usePatientPage();

  // Local state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filter states
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedExperience, setSelectedExperience] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [ratingRange, setRatingRange] = useState([0, 5]);
  const [patientCountRange, setPatientCountRange] = useState([0, 1000]);

  // ====================== COMPUTED VALUES ======================
  const entityType = useMemo(() => {
    if (isDoctorPage) return "Doctor";
    if (isPatientPage) return "Patient";
    return "Device";
  }, [isDoctorPage, isPatientPage]);

  const pageTitle = useMemo(() => `${entityType}s List`, [entityType]);

  const searchPlaceholder = useMemo(() => `Search for ${entityType.toLowerCase()}s...`, [entityType]);

  // ====================== HANDLERS ======================
  const handleDeleteButtonClick = useCallback(() => {
    if (!selectedCount) {
      toast.error(`Please select ${entityType.toLowerCase()}s to delete`);
      return;
    }

    if (onDeleteClick) {
      onDeleteClick();
    }
  }, [selectedCount, entityType, onDeleteClick]);

  // Filter handlers
  const toggleSpecialty = useCallback((specialty) => {
    setSelectedSpecialties((prev) =>
      prev.includes(specialty) ? prev.filter((s) => s !== specialty) : [...prev, specialty]
    );
  }, []);

  const toggleExperience = useCallback((experience) => {
    setSelectedExperience((prev) =>
      prev.includes(experience) ? prev.filter((e) => e !== experience) : [...prev, experience]
    );
  }, []);

  const toggleAvailability = useCallback((availability) => {
    setSelectedAvailability((prev) =>
      prev.includes(availability) ? prev.filter((a) => a !== availability) : [...prev, availability]
    );
  }, []);

  const clearAllFilters = useCallback(() => {
    setSelectedSpecialties([]);
    setSelectedExperience([]);
    setSelectedAvailability([]);
    setRatingRange([0, 5]);
    setPatientCountRange([0, 1000]);
  }, []);

  const applyFilters = useCallback(() => {
    setIsDrawerOpen(false);
    toast.success("Filters applied successfully!");
  }, []);

  // ====================== RENDER ======================
  return (
    <>
      <div className="flex flex-col gap-4 xl:gap-0 xl:flex-row justify-between my-8">
        {/* Title & Delete Button */}
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold">{pageTitle}</h2>
          {selectedCount > 0 || !isPatientPage && (
            <DeleteButton selectedCount={selectedCount} onClick={handleDeleteButtonClick} entityType={entityType} />
          )}
        </div>

        {/* Search & Controls */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <SearchInput value={searchTerm} onChange={setSearchTerm} placeholder={searchPlaceholder} />

          {isDoctorPage && setLimitCount && (
            <LimitSelector value={limitCount} onChange={setLimitCount} options={SELECT_OPTIONS} />
          )}

          {role === "doctor" && <FilterButton onClick={() => setIsDrawerOpen(true)} />}
        </div>
      </div>

      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Filter Drawer */}
      <Drawer
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        specialtyOptions={specialtyOptions}
        experienceOptions={experienceOptions}
        selectedSpecialties={selectedSpecialties}
        selectedExperience={selectedExperience}
        ratingRange={ratingRange}
        setRatingRange={setRatingRange}
        patientCountRange={patientCountRange}
        setPatientCountRange={setPatientCountRange}
        availabilityOptions={availabilityOptions}
        selectedAvailability={selectedAvailability}
        clearAllFilters={clearAllFilters}
        applyFilters={applyFilters}
        toggleSpecialty={toggleSpecialty}
        toggleAvailability={toggleAvailability}
        toggleExperience={toggleExperience}
      />
    </>
  );
}