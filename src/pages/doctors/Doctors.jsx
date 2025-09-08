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
  const { doctors, isLoading, error } = useSelector((state) => state.admin || { doctors: [] });
  const { role } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // State declarations
  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(100);

  // Fetch doctors when the component mounts and the user is an admin
  useEffect(() => {
    if (role === "admin") {
      dispatch(fetchAllDoctors());
    }
  }, [dispatch, role]);

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prev) =>
      prev.includes(doctorId) ? prev.filter((id) => id !== doctorId) : [...prev, doctorId]
    );
  };

  console.log(doctors);

  const handleDeleteSelected = async () => {
    try {
      await dispatch(deleteDoctors(selectedDoctorIds)).unwrap();
      dispatch(fetchAllDoctors());
    } catch (err) {
      console.error("Failed to delete doctors:", err);
    } finally {
      setDeleteDocModal(false);
      setSelectedDoctorIds([]);
    }
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        if (key === "profileImage" && data[key] && data[key][0]) {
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

  const handleAddModalClose = () => {
    reset();
    setAddDoctorModal(false);
  };

  const handleDeleteModalClose = () => {
    setDeleteDocModal(false);
  };

  // Filter and limit doctors based on search term and limit count
  let filteredAndLimitedDoctors = [];
  
  if (doctors && doctors.length > 0) {
    // First filter based on search term
    const filtered = doctors.filter(doc => {
      const fullName = `${doc.name || ""} ${doc.lastname || ""}`.toLowerCase();
      const searchLower = searchTerm.toLowerCase();
      
      return (
        fullName.includes(searchLower) ||
        (doc.nationalId && doc.nationalId.includes(searchTerm)) ||
        (doc.phoneNumber && doc.phoneNumber.includes(searchTerm)) ||
        (doc.fullName && doc.fullName.toLowerCase().includes(searchLower))
      );
    });
    
    // Then apply the limit
    filteredAndLimitedDoctors = filtered.slice(0, limitCount);
  }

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
              {errors.profileImage && (
                <span className="text-red-500 text-xs mt-1 block">
                  • {errors.profileImage?.message}
                </span>
              )}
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

      <TopMenu 
        deleteModal={deleteDocModal} 
        selectedCount={selectedDoctorIds.length} 
        setDeleteModal={setDeleteDocModal}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onDeleteSelected={handleDeleteSelected}
        limitCount={limitCount}
        setLimitCount={setLimitCount}
      />
      <DashedHr />
      <TableTitle />

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <p>Loading doctors...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : filteredAndLimitedDoctors.length > 0 ? (
          filteredAndLimitedDoctors.map((doc) => {
            return (
              <Doctor
                key={doc.doctor_id}
                id={doc.doctor_id}
                name={doc.name + " " + doc.lastname || ""}
                device={doc.devices || 0}
                patient={doc.patients || 0}
                usage={doc.usage || 0}
                canceledPatient={doc.canceledPatients || 0}
                isChecked={selectedDoctorIds.includes(doc.doctor_id)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${(doc.fullName || "").replace(" ", "-")}`}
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