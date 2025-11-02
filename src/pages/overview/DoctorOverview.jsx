import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { UserInfo } from "../../components/Header";
import DashedHr from "../../UI/DashedHr";
import WeeklyAppointmentScheduler from "./_components/WeeklyAppointmentScheduler";
import OverviewList from "./_components/OverviewList";
import TableTitle from "../../UI/TableTitle";
import { Link } from "react-router-dom";
import Statistics from "./_components/Statistics";
import Button from "../../UI/Button";
import {
  fetchAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  setSelectedWeek,
} from "../../redux/slices/doctorSlice";
import Modal from "../../UI/Modal";
import PatientSelector from "./_components/PatientSelector";

import LoadingSpinner from "../../UI/LoadingSpinner";
import SkeletonLoader from "../../UI/SkeletonLoader";
import fixProfilePhoto from "../../utils/fixProfilePhoto";

export default function DoctorOverview() {
  const dispatch = useDispatch();
  const { appointments, isLoading, selectedWeek } = useSelector(
    (state) => state.doctor
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);

  // Form states for Add Modal
  const [addFormData, setAddFormData] = useState({
    patient_id: "",
    dt: "",
    status: "scheduled",
    description: "",
  });

  // Form states for Update Modal
  const [updateFormData, setUpdateFormData] = useState({
    dt: "",
    status: "",
    description: "",
  });

  // Helper function to check if a date is today
  const isToday = (dateString) => {
    if (!dateString) return false;
    const today = new Date();
    const compareDate = new Date(dateString);
    return (
      compareDate.getDate() === today.getDate() &&
      compareDate.getMonth() === today.getMonth() &&
      compareDate.getFullYear() === today.getFullYear()
    );
  };

  // Fetch appointments on component mount
  useEffect(() => {
    dispatch(fetchAppointments());
  }, [dispatch]);

  // Update form when selectedAppointment changes
  useEffect(() => {
    if (selectedAppointment) {
      setUpdateFormData({
        dt: selectedAppointment.dt || "",
        status: selectedAppointment.status || "",
        description: selectedAppointment.description || "",
      });
    }
  }, [selectedAppointment]);

  // Handle week navigation
  const navigateWeek = (direction) => {
    const currentDate = new Date(selectedWeek);
    currentDate.setDate(currentDate.getDate() + direction * 7);
    dispatch(setSelectedWeek(currentDate.toISOString().split("T")[0]));
  };

  // Handle add appointment form submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !addFormData.patient_id ||
      !addFormData.dt ||
      !addFormData.description
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await dispatch(createAppointment(addFormData)).unwrap();
      dispatch(fetchAppointments());
      toast.success("Appointment created successfully!");
      setShowAddModal(false);
      // Reset form
      setAddFormData({
        patient_id: "",
        dt: "",
        status: "scheduled",
        description: "",
      });
    } catch (error) {
      toast.error("Failed to create appointment. Please try again.");
    }
  };

  // Handle update appointment form submit
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    if (!selectedAppointment) return;

    // Validation
    if (!updateFormData.dt || !updateFormData.description) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await dispatch(
        updateAppointment({
          appointmentId: selectedAppointment.id,
          updateData: updateFormData,
        })
      ).unwrap();
      dispatch(fetchAppointments());
      toast.info("Appointment updated successfully!");
      setShowUpdateModal(false);
      setSelectedAppointment(null);
    } catch (error) {
      toast.error("Failed to update appointment. Please try again.");
    }
  };

  // Handle completed checkbox toggle
  const handleCompletedToggle = (e) => {
    const isChecked = e.target.checked;
    setUpdateFormData((prev) => ({
      ...prev,
      status: isChecked ? "completed" : "scheduled",
    }));
  };

  // Handle delete appointment
  const handleDeleteAppointment = (appointmentId) => {
    setAppointmentToDelete(appointmentId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await dispatch(deleteAppointment(appointmentToDelete)).unwrap();
      toast.success("Appointment deleted successfully!");
      setShowDeleteModal(false);
      setAppointmentToDelete(null);
    } catch (error) {
      toast.error("Failed to delete appointment. Please try again.");
    }
  };

  // Handle appointment click (for editing)
  const handleAppointmentClick = (appointment) => {
    setSelectedAppointment(appointment);
    setShowUpdateModal(true);
  };

  // Handle form input changes
  const handleAddFormChange = (field, value) => {
    setAddFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdateFormChange = (field, value) => {
    setUpdateFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="grid grid-cols-12 h-screen overflow-hidden">
      <div className="col-span-3 bg-[#EFEFEF] py-10 px-4">
        <Statistics />
      </div>

      <div className="col-span-9 px-7 pt-8 flex flex-col h-full overflow-hidden">
        <div className="w-full flex justify-end flex-shrink-0">
          <UserInfo />
        </div>

        {/* Patient Section */}
        <section
          className="flex-1 flex flex-col overflow-hidden mb-4"
          style={{ minHeight: 0 }}
        >
          <div className="flex justify-between flex-shrink-0 my-4">
            <h2 className="text-xl font-bold">Patients</h2>
            <Link to="/patients" className="flex items-center text-xs pr-4">
              View All →
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="py-8">
              <OverviewList />
            </div>
          </div>
        </section>

        <div className="flex-shrink-0">
          <DashedHr />
        </div>

        {/* Appointments Section */}
        <section>
          <div className="flex items-center justify-between gap-2 flex-shrink-0 my-4">
            <h2 className="text-xl font-bold">Today Schedule</h2>
            <Button
              varient="primary"
              onClick={() => setShowAddModal(true)}
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <LoadingSpinner variant="spinner" size="xs" color="white" />
                  Adding...
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 25 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8.19336 13H16.3867"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12.29 17.0967V8.90332"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9.21751 23.2416H15.3625C20.4833 23.2416 22.5317 21.1933 22.5317 16.0725V9.92747C22.5317 4.80663 20.4833 2.7583 15.3625 2.7583H9.21751C4.09667 2.7583 2.04834 4.80663 2.04834 9.92747V16.0725C2.04834 21.1933 4.09667 23.2416 9.21751 23.2416Z"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Add Appointment
                </div>
              )}
            </Button>
          </div>

          {/* Week Navigation and Status Filter */}
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <Button
                varient="primary"
                className="bg-white !text-black"
                onClick={() => navigateWeek(-1)}
                disabled={isLoading}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.75 15.75 3 12m0 0 3.75-3.75M3 12h18"
                  />
                </svg>
              </Button>

              <span className="text-sm font-medium text-gray-700">
                Week of
                {new Date(selectedWeek).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>

              <Button
                varient="primary"
                className="bg-white !text-black"
                onClick={() => navigateWeek(1)}
                disabled={isLoading}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3"
                  />
                </svg>
              </Button>
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-around py-8 flex-shrink-0">
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
              <SkeletonLoader variant="card" count={1} />
            </div>
          ) : (
            <WeeklyAppointmentScheduler
              appointments={appointments}
              onAppointmentClick={handleAppointmentClick}
              onAppointmentDelete={handleDeleteAppointment}
              selectedWeek={selectedWeek}
              onWeekChange={navigateWeek}
            />
          )}
        </section>
      </div>

      {/* Add Appointment Modal */}
      {showAddModal && (
        <Modal
          open={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Add New Appointment"
          size="lg"
        >
          <div className="p-6">
            <div className="space-y-4">
              <PatientSelector
                value={addFormData.patient_id}
                onChange={(patientId) =>
                  handleAddFormChange("patient_id", patientId)
                }
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={addFormData.dt}
                  onChange={(e) => handleAddFormChange("dt", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={addFormData.description}
                  onChange={(e) =>
                    handleAddFormChange("description", e.target.value)
                  }
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter appointment description"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
              <Button
                varient="secondary"
                onClick={() => setShowAddModal(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                varient="primary"
                onClick={handleAddSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner variant="spinner" size="xs" color="white" />
                    Creating...
                  </span>
                ) : (
                  "Create Appointment"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Update Appointment Modal */}
      {showUpdateModal && selectedAppointment && (
        <Modal
          open={showUpdateModal}
          onClose={() => {
            setShowUpdateModal(false);
            setSelectedAppointment(null);
          }}
          title="Update Appointment"
          size="lg"
        >
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4 p-4 bg-gray-50 rounded-md">
              <img
                src={fixProfilePhoto(selectedAppointment.profile_image)}
                alt=""
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h4 className="font-medium text-gray-900">
                  {selectedAppointment.patient_name}{" "}
                  {selectedAppointment.patient_lastname}
                </h4>
                <p className="text-sm text-gray-600">
                  ID: {selectedAppointment.patient_id}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={updateFormData.dt}
                  onChange={(e) => handleUpdateFormChange("dt", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={updateFormData.description}
                  onChange={(e) =>
                    handleUpdateFormChange("description", e.target.value)
                  }
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter appointment description"
                  required
                />
              </div>
            </div>

            {/* Completed Checkbox - Only visible for today's appointments */}
            {isToday(updateFormData.dt) && (
              <div className="mt-4">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={updateFormData.status === "completed"}
                    onChange={handleCompletedToggle}
                    className="w-3.5 cursor-pointer accent-gray-400"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900 flex items-center gap-2">
                    completed
                  </span>
                </label>
                {updateFormData.status === "completed" && (
                  <p className="mt-2 text-xs text-green-700">
                    ✓ This appointment is marked as completed
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
              <Button
                varient="secondary"
                onClick={() => {
                  setShowUpdateModal(false);
                  setSelectedAppointment(null);
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                varient="primary"
                onClick={handleUpdateSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner variant="spinner" size="xs" color="white" />
                    Updating...
                  </span>
                ) : (
                  "Update Appointment"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm Deletion"
          size="sm"
        >
          <div className="p-4 text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Are you sure you want to delete this appointment?
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              This action cannot be undone.
            </p>
            <div className="flex justify-center space-x-4">
              <Button onClick={() => setShowDeleteModal(false)}>Cancel</Button>
              <Button
                varient="primary"
                className="bg-red-500 text-white"
                onClick={confirmDelete}
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner variant="spinner" size="xs" color="white" />
                    Deleting...
                  </span>
                ) : (
                  "Delete"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
