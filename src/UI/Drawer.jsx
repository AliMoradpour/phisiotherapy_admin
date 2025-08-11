import { useLocation } from "react-router-dom";
import Button from "./Button";
import useDoctorPage from "../hooks/useDoctorPage";

export default function Drawer({
  isDrawerOpen,
  setIsDrawerOpen,
  specialtyOptions,
  experienceOptions,
  selectedSpecialties,
  selectedExperience,
  ratingRange,
  setRatingRange,
  patientCountRange,
  setPatientCountRange,
  availabilityOptions,
  selectedAvailability,
  clearAllFilters,
  applyFilters,
  toggleSpecialty,
  toggleExperience,
  toggleAvailability,
}) {
  const isDoctorPage = useDoctorPage()

  return (
    <div
      className={`fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
        isDrawerOpen ? "translate-x-0" : "translate-x-full"
      }`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Filter {isDoctorPage ? "Doctors" : "Devices"}</h3>
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Specialty Filter */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Specialty</h4>
            <div className="flex flex-wrap gap-2">
              {specialtyOptions.map((specialty) => (
                <button
                  key={specialty}
                  onClick={() => toggleSpecialty(specialty)}
                  className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                    selectedSpecialties.includes(specialty)
                      ? "bg-blue-100 border-blue-300 text-blue-700"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}>
                  {specialty}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Filter */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Experience</h4>
            <div className="space-y-2">
              {experienceOptions.map((experience) => (
                <label key={experience} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedExperience.includes(experience)}
                    onChange={() => toggleExperience(experience)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{experience}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rating Range */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Rating</h4>
            <div className="px-3">
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={ratingRange[1]}
                onChange={(e) => setRatingRange([ratingRange[0], parseFloat(e.target.value)])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0</span>
                <span className="font-medium">{ratingRange[1]}+ stars</span>
                <span>5</span>
              </div>
            </div>
          </div>

          {/* Patient Count Range */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Patient Count</h4>
            <div className="px-3">
              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={patientCountRange[1]}
                onChange={(e) => setPatientCountRange([patientCountRange[0], parseInt(e.target.value)])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0</span>
                <span className="font-medium">{patientCountRange[1]}+ patients</span>
                <span>1000</span>
              </div>
            </div>
          </div>

          {/* Availability Filter */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Availability</h4>
            <div className="space-y-2">
              {availabilityOptions.map((availability) => (
                <label key={availability} className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    checked={selectedAvailability.includes(availability)}
                    onChange={() => toggleAvailability(availability)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{availability}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex gap-3">
            <Button varient="outline" onClick={clearAllFilters} className="flex-1 text-sm">
              Clear All
            </Button>
            <Button
              varient="primary"
              onClick={applyFilters}
              className="flex-1 bg-blue-600 text-white text-sm hover:bg-blue-700">
              Apply Filters
            </Button>
          </div>

          {/* Active Filters Count */}
          {selectedSpecialties.length + selectedExperience.length + selectedAvailability.length > 0 && (
            <div className="mt-3 text-center">
              <span className="text-xs text-gray-500">
                {selectedSpecialties.length + selectedExperience.length + selectedAvailability.length} filters active
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
