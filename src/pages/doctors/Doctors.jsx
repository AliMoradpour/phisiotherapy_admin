import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import TextInput from "../../UI/TextInput";
import TableTitle from "../../UI/TableTitle";
import DoctorReassignmentModal from "../../components/DoctorReassignmentModal";
import {
  fetchAllDoctors,
  fetchAllDevices,
  addDoctor,
  reassignAndDeleteDoctors,
  clearError,
} from "../../redux/slices/adminSlice";
import { toast } from "react-toastify";

const schema = yup.object({
  name: yup.string().required("First name is required"),
  lastname: yup.string().required("Last name is required"),
  social_security_number: yup
    .string()
    .required("SSN is required")
    .matches(/^\d{10}$/, "SSN must be 10 digits"),
  specialization: yup.string().required("Specialization is required"),
  phone_number_office: yup
    .string()
    .required("Office phone is required")
    .matches(/^(\+98|0)?9\d{9}$/, "Phone number not valid"),
  username: yup.string().required("Username is required"),
  password: yup.string().required("Password is required").min(8),
});

export default function Doctors() {
  const dispatch = useDispatch();
  const { doctors, devices, isLoading, isDeleting, isReassigning, error, deleteError } = useSelector(
    (state) =>
      state.admin || {
        doctors: [],
        devices: [],
        isDeleting: false,
        isReassigning: false,
        deleteError: null,
      }
  );
  const { role } = useSelector((state) => state.auth);

  // Modal states
  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
  const [reassignmentModal, setReassignmentModal] = useState(false);
  const [selectedReassignDoctor, setSelectedReassignDoctor] = useState(null);

  // Selection and filtering states
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(100);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Fetch doctors & devices on mount
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
      dispatch(fetchAllDevices());
    }
  }, [dispatch, role]);

  // Handle delete error
  useEffect(() => {
    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearError());
    }
  }, [deleteError, dispatch]);

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId) ? prev.filter((id) => id !== doctorId) : [...prev, doctorId]
    );
  };

  const handleDeleteClick = () => {
    if (!selectedDoctorIds.length) return toast.error("Please select doctors to delete");
    setDeleteConfirmModal(false);
    setReassignmentModal(true);
  };

  const handleReassignmentConfirm = async ({ doctor_ids, reassign_to_id }) => {
    if (!doctor_ids.length) return toast.error("No doctors selected!");
    if (!reassign_to_id) return toast.error("Select a doctor to reassign to!");

    const payload = { doctor_ids, reassign_to_id };

    try {
      await dispatch(reassignAndDeleteDoctors(payload)).unwrap();
      toast.success(`${doctor_ids.length} doctor${doctor_ids.length > 1 ? "s" : ""} deleted successfully!`);
      setSelectedDoctorIds([]);
      setReassignmentModal(false);
      dispatch(fetchAllDoctors());
    } catch (err) {
      toast.error(err?.message || "Failed to delete doctors.");
    }
  };

  const handleIndividualDelete = (doctorId) => {
    setSelectedDoctorIds([doctorId]);
    setReassignmentModal(true);
  };

  const handleAddDoctor = async (data) => {
    setIsAddingDoctor(true);
    try {
      await dispatch(addDoctor(data)).unwrap();
      toast.success("Doctor added successfully!");
      reset();
      setAddDoctorModal(false);
      dispatch(fetchAllDoctors());
    } catch (err) {
      toast.error(err?.message || "Failed to add doctor.");
    } finally {
      setIsAddingDoctor(false);
    }
  };

  const filteredAndLimitedDoctors = doctors
    ?.filter((doc) => {
      const fullName = `${doc.name || ""} ${doc.lastname || ""}`.toLowerCase();
      const searchLower = searchTerm.toLowerCase();
      return (
        fullName.includes(searchLower) ||
        (doc.social_security_number && doc.social_security_number.includes(searchTerm)) ||
        (doc.phone_number_office && doc.phone_number_office.includes(searchTerm))
      );
    })
    .slice(0, limitCount);

  if (role !== "admin") {
    return (
      <p className="text-center text-gray-500 h-32 flex items-center justify-center">
        You do not have permission to view this page.
      </p>
    );
  }

  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* Add Doctor */}
      <div className="flex justify-end mb-2">
        <Button varient="primary" onClick={() => setAddDoctorModal(true)}>
          Add Doctor
        </Button>
      </div>

      {/* Add Doctor Modal */}
      <Modal open={addDoctorModal} onClose={() => setAddDoctorModal(false)} title="Add New Doctor" size="lg">
        <form onSubmit={handleSubmit(handleAddDoctor)} className="px-5 space-y-4">
          <div className="flex gap-4">
            <TextInput label="First Name" name="name" register={register} error={errors.name?.message} />
            <TextInput label="Last Name" name="lastname" register={register} error={errors.lastname?.message} />
          </div>
          <TextInput
            label="Social Security Number"
            name="social_security_number"
            register={register}
            error={errors.social_security_number?.message}
          />
          <TextInput
            label="Specialization"
            name="specialization"
            register={register}
            error={errors.specialization?.message}
          />
          <TextInput
            label="Office Phone"
            name="phone_number_office"
            register={register}
            error={errors.phone_number_office?.message}
          />
          <div className="flex gap-4">
            <TextInput label="Username" name="username" register={register} error={errors.username?.message} />
            <TextInput
              type="password"
              label="Password"
              name="password"
              register={register}
              error={errors.password?.message}
            />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button varient="secondary" onClick={() => setAddDoctorModal(false)}>
              Cancel
            </Button>
            <Button type="submit" varient="primary" disable={isAddingDoctor}>
              {isAddingDoctor ? "Adding Doctor..." : "Add Doctor"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteConfirmModal} onClose={() => setDeleteConfirmModal(false)} title="Delete Doctors" size="md">
        <div className="p-6 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Delete {selectedDoctorIds.length} Doctor{selectedDoctorIds.length > 1 ? "s" : ""}
          </h3>
          <p className="text-sm text-gray-500 mb-6">
            You are about to delete {selectedDoctorIds.length} doctor{selectedDoctorIds.length > 1 ? "s" : ""}. Their
            data will need to be reassigned to another doctor before deletion.
          </p>
          <div className="flex justify-center gap-4">
            <Button varient="secondary" onClick={() => setDeleteConfirmModal(false)}>
              Cancel
            </Button>
            <Button varient="danger" onClick={handleDeleteClick}>
              Continue to Reassignment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Doctor Reassignment Modal */}
      <DoctorReassignmentModal
        isOpen={reassignmentModal}
        onClose={() => {
          setReassignmentModal(false);
          setSelectedDoctorIds([]);
          setSelectedReassignDoctor(null);
        }}
        onConfirm={handleReassignmentConfirm}
        selectedDoctorIds={selectedDoctorIds}
        selectedReassignDoctor={selectedReassignDoctor}
        setSelectedReassignDoctor={setSelectedReassignDoctor}
        isLoading={isDeleting || isReassigning}
      />

      {/* Top Menu + Table */}
      <TopMenu
        deleteModal={deleteConfirmModal}
        selectedCount={selectedDoctorIds.length}
        setDeleteModal={setDeleteConfirmModal}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onDeleteSelected={() => setDeleteConfirmModal(true)}
        limitCount={limitCount}
        setLimitCount={setLimitCount}
        role={role}
      />
      <DashedHr />
      <TableTitle />

      {/* Doctor List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <p>Loading doctors...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : filteredAndLimitedDoctors.length > 0 ? (
          filteredAndLimitedDoctors.map((doc) => {
            const doctorDevices = devices.filter((d) => doc.device_ids?.includes(d.id));
            return (
              <Doctor
                key={doc.doctor_id}
                id={doc.doctor_id}
                name={`${doc.name} ${doc.lastname}`}
                // profile={doc.profile_photo}
                devices={doctorDevices}
                patient={doc.patients_count || 0}
                usage={doc.allocated_minutes > 0 ? ((doc.used_minutes / doc.allocated_minutes) * 100).toFixed(1) : 0}
                canceledPatient={doc.canceledPatients || 0}
                isChecked={selectedDoctorIds.includes(doc.doctor_id)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${doc.doctor_id}`}
                onDelete={handleIndividualDelete}
                isLoadingDelete={isDeleting && selectedDoctorIds.includes(doc.doctor_id)}
              />
            );
          })
        ) : searchTerm ? (
          <p className="text-gray-500 text-center">No doctors found matching "{searchTerm}".</p>
        ) : (
          <p className="text-gray-500 text-center">No doctors available.</p>
        )}
      </div>
    </section>
  );
}
