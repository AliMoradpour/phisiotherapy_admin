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
import { fetchAllDoctors, addDoctor, deleteDoctors } from "../../redux/slices/adminSlice";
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
  const { doctors, isLoading, error } = useSelector((state) => state.admin || { doctors: [] });
  const { role } = useSelector((state) => state.auth);

  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [limitCount, setLimitCount] = useState(100);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Fetch all doctors on mount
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

  const handleDeleteSelected = async () => {
    try {
      await dispatch(deleteDoctors(selectedDoctorIds)).unwrap();
      dispatch(fetchAllDoctors());
      toast.success("Selected doctors deleted!");
    } catch (err) {
      toast.error(err);
    } finally {
      setDeleteDocModal(false);
      setSelectedDoctorIds([]);
    }
  };

  const handleAddDoctor = async (data) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("lastname", data.lastname);
      formData.append("social_security_number", data.social_security_number);
      formData.append("specialization", data.specialization);
      formData.append("phone_number_office", data.phone_number_office);
      formData.append("username", data.username);
      formData.append("password", data.password);
      formData.append("profile_photo", data.profile_photo[0]);

      await dispatch(addDoctor(formData)).unwrap();
      toast.success("Doctor added successfully!");
      reset();
      setAddDoctorModal(false);
      dispatch(fetchAllDoctors());
    } catch (err) {
      toast.error(err || "Failed to add doctor.");
    }
  };

  const handleAddModalClose = () => {
    reset();
    setAddDoctorModal(false);
  };

  const handleDeleteModalClose = () => setDeleteDocModal(false);

  // Filter & limit doctors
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
      <div className="flex justify-end gap-2 flex-shrink-0 mb-2">
        <Button varient="primary" onClick={() => setAddDoctorModal(true)}>
          Add Doctor
        </Button>
      </div>

      {/* Add Doctor Modal */}
      <Modal open={addDoctorModal} onClose={handleAddModalClose} title="Add New Doctor" size="lg">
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
          <div>
            <label className="block text-sm font-medium mb-1">Profile Photo</label>
            <input type="file" {...register("profile_photo")} accept="image/*" />
            {errors.profile_photo && <p className="text-red-500 text-xs mt-1">{errors.profile_photo.message}</p>}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button varient="secondary" onClick={handleAddModalClose}>
              Cancel
            </Button>
            <Button type="submit" varient="primary">
              Add Doctor
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteDocModal} onClose={handleDeleteModalClose} title="Delete Doctors" size="sm">
        <div className="p-4 text-center">
          <p>Are you sure you want to delete the selected {selectedDoctorIds.length} doctor(s)?</p>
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
          filteredAndLimitedDoctors.map((doc) => (
            <Doctor
              key={doc.doctor_id}
              id={doc.doctor_id}
              name={`${doc.name} ${doc.lastname}`}
              device={doc.device_ids?.length || 0}
              patient={doc.patients_count || 0}
              usage={doc.allocated_minutes > 0 ? ((doc.used_minutes / doc.allocated_minutes) * 100).toFixed(1) : 0}
              canceledPatient={doc.canceledPatients || 0}
              isChecked={selectedDoctorIds.includes(doc.doctor_id)}
              handleCheck={handleDoctorCheck}
              docUrl={`/doctors/${doc.doctor_id}`}
            />
          ))
        ) : searchTerm ? (
          <p className="text-gray-500 text-center">No doctors found matching "{searchTerm}".</p>
        ) : (
          <p className="text-gray-500 text-center">No doctors available.</p>
        )}
      </div>
    </section>
  );
}
