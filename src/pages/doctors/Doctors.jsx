import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";

import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import TextInput from "../../UI/TextInput";
import Textarea from "../../UI/Textarea";
import TableTitle from "../../UI/TableTitle";

import {
  fetchAllDoctors,
  addDoctor,
  deleteDoctors,
} from "../../redux/slices/adminSlice";

const schema = yup.object({
  age: yup
    .number()
    .typeError("Age must be a number")
    .positive("Age must be positive")
    .integer("Age must be a whole number")
    .min(1)
    .max(120),
  phoneNumber: yup
    .string()
    .matches(/^(\+98|0)?9\d{9}$/, "Phone number not valid"),
  fullName: yup.string().required("Full name is required").min(5),
  roomNumber: yup
    .number()
    .typeError("Room must be a number")
    .positive("Room number must be positive")
    .integer("Room number must be a whole number")
    .max(250),
  nationalId: yup
    .string()
    .required("National ID is required")
    .matches(/^\d{10}$/, "National ID must be 10 digits"),
  password: yup.string().required("Password is required").min(8),
  information: yup.string().max(500),
  profileImage: yup.mixed().required("Profile Image required"),
});

export default function Doctors() {
  const dispatch = useDispatch();
  const { doctors, isLoading, error } = useSelector((state) => state.admin);
  const { role } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);

  // Fetch doctors when the component mounts and the user is an admin.
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
    }
  }, [dispatch, role]);

  /**
   * Toggles the selection state of a doctor.
   * @param {string} doctorId - The ID of the doctor to select/deselect.
   */
  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId) ? prev.filter((id) => id !== doctorId) : [...prev, doctorId]
    );
  };

  /**
   * Handles the deletion of selected doctors after confirmation.
   */
  const handleDeleteSelected = () => {
    // Dispatch the delete action and reset the selected IDs.
    dispatch(deleteDoctors(selectedDoctorIds));
    setDeleteDocModal(false); // Close the confirmation modal.
    setSelectedDoctorIds([]);
  };

  /**
   * Handles the submission of the Add Doctor form.
   * @param {Object} data - The validated form data.
   */
  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        // Handle file append for the image.
        if (key === "profileImage" && data[key] instanceof FileList) {
          formData.append(key, data[key][0]);
        } else {
          formData.append(key, data[key]);
        }
      });

      await dispatch(addDoctor(formData)).unwrap();
      reset();
      setAddDoctorModal(false);
    } catch (err) {
      console.error("Failed to add doctor:", err);
    }
  };

  /**
   * Closes the Add Doctor modal and resets the form.
   */
  const handleAddModalClose = () => {
    reset();
    setAddDoctorModal(false);
  };

  /**
   * Closes the Delete Doctor confirmation modal.
   */
  const handleDeleteModalClose = () => {
    setDeleteDocModal(false);
  };

  if (role !== "admin") {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <section
      className="px-8 h-full flex flex-col overflow-hidden"
      style={{ height: "calc(100vh - 80px)" }}
    >
      <div className="flex justify-end flex-shrink-0 gap-2">
        <Button varient="primary" onClick={() => setAddDoctorModal(true)}>
          Add Doctor
        </Button>
        <Button
          varient="danger"
          onClick={() => setDeleteDocModal(true)}
          disabled={selectedDoctorIds.length === 0}
        >
          Delete Selected ({selectedDoctorIds.length})
        </Button>
      </div>

      {/* Add Doctor Modal */}
      <Modal open={addDoctorModal} onClose={handleAddModalClose} title="Add New Doctor" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="px-5">
          <div className="flex items-center justify-center gap-6">
            <div className="w-30 h-28 border-2 border-black/40 rounded-2xl flex flex-col items-center justify-end cursor-pointer">
              <label htmlFor="profileImage" className="text-gray-400 text-xs mb-2 mt-4">
                Profile Image
              </label>
              <input
                id="profileImage"
                type="file"
                className="hidden"
                accept="image/*"
                {...register("profileImage")}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-4">
                <TextInput label="Age" name="age" register={register} error={errors.age?.message} />
                <TextInput label="Phone Number" name="phoneNumber" register={register} error={errors.phoneNumber?.message} />
              </div>
              <div className="flex flex-col gap-4">
                <TextInput label="Full Name" name="fullName" register={register} error={errors.fullName?.message} />
                <TextInput label="Room Number" name="roomNumber" register={register} error={errors.roomNumber?.message} />
              </div>
            </div>
          </div>

          <DashedHr className="my-4" />

          <div className="flex justify-between items-center">
            <div className="space-y-8">
              <TextInput label="National ID" name="nationalId" register={register} error={errors.nationalId?.message} />
              <TextInput
                label="Password"
                name="password"
                type="password"
                register={register}
                error={errors.password?.message}
              />
            </div>
            <Textarea label="Information" name="information" register={register} error={errors.information?.message} />
          </div>

          <Button type="submit" varient="primary" className="ml-auto mt-8">
            Add Doctor
          </Button>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteDocModal}
        onClose={handleDeleteModalClose}
        title="Delete Doctors"
        size="sm"
      >
        <div className="p-4 text-center">
          <p>
            Are you sure you want to delete the selected {selectedDoctorIds.length} doctor(s)?
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Button varient="secondary" onClick={handleDeleteModalClose}>
              Cancel
            </Button>
            <Button varient="danger" onClick={handleDeleteSelected}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      <TopMenu />
      <DashedHr />
      <TableTitle />

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <p>Loading doctors...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : doctors.length > 0 ? (
          doctors.map((doc) => {
            const doctorId = doc.id; // Assuming `doc.id` is the unique identifier.
            return (
              <Doctor
                key={doctorId}
                id={doctorId}
                name={doc.fullName}
                device={doc.devices || 0}
                patient={doc.patients || 0}
                usage={doc.usage || 0}
                canceledPatient={doc.canceledPatients || 0}
                isChecked={selectedDoctorIds.includes(doctorId)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${doc.fullName.replace(" ", "-")}`}
              />
            );
          })
        ) : (
          <p className="text-gray-500 text-center">No doctors available.</p>
        )}
      </div>
    </section>
  );
}
