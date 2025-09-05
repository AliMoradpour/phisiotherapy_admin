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

import { fetchAdminDoctors, addDoctor, deleteAdminDoctors } from "../../redux/slices/adminDoctorSlice";

const schema = yup.object({
  age: yup.number().typeError("Age must be a number").positive().integer().min(1).max(120),
  phoneNumber: yup.string().matches(/^(\+98|0)?9\d{9}$/, "Phone number not valid"),
  fullName: yup.string().required().min(5),
  roomNumber: yup.number().typeError("Room must be a number").positive().integer().max(250),
  nationalId: yup.string().required().matches(/^\d{10}$/, "National ID must be 10 digits"),
  password: yup.string().required().min(8),
  information: yup.string().max(500),
  profileImage: yup.mixed().required("Profile Image required"),
});

export default function Doctors() {
  const dispatch = useDispatch();
  const { doctors, loading, error } = useSelector((state) => state.doctor);
  const { token } = useSelector((state) => state.user);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
  });

  const [addDoctorModal, setAddDoctorModal] = useState(false);
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);

  const selectedDocCount = selectedDoctorIds.length;

  useEffect(() => {
    if (token) dispatch(fetchAdminDoctors());
  }, [dispatch, token]);

  const getDoctorId = (doc, index) => {
    return doc.doctor_id
  };

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds(prev => {
      const newSelection = prev.includes(doctorId) 
        ? prev.filter(id => id !== doctorId) 
        : [...prev, doctorId];
      console.log('New selection will be:', newSelection);
      return newSelection;
    });
  };

  const handleDeleteSelected = () => {
    if (selectedDoctorIds.length === 0) return;
    if (!window.confirm("Are you sure you want to delete selected doctors?")) return;

    dispatch(deleteAdminDoctors(selectedDoctorIds));
    setSelectedDoctorIds([]);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => formData.append(key, data[key]));
      await dispatch(addDoctor(formData)).unwrap();
      reset();
      setAddDoctorModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleModalClose = () => {
    reset();
    setAddDoctorModal(false);
  };

  return (
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      <div className="flex justify-end flex-shrink-0 gap-2">
        <Button varient="primary" onClick={() => setAddDoctorModal(true)}>Add Doctor</Button>
        <Button varient="danger" onClick={handleDeleteSelected} disabled={selectedDoctorIds.length === 0}>
          Delete Selected ({selectedDoctorIds.length})
        </Button>

        <Modal open={addDoctorModal} onClose={handleModalClose} title="Add New Doctor" size="lg">
          <form onSubmit={handleSubmit(onSubmit)} className="px-5">
            <div className="flex items-center justify-center gap-6">
              <div className="w-30 h-28 border-2 border-black/40 rounded-2xl flex flex-col items-center justify-end cursor-pointer">
                <label htmlFor="profile" className="text-gray-400 text-xs mb-2 mt-4">Profile Image</label>
                <input
                  id="profile"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={e => setValue("profileImage", e.target.files[0])}
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-4">
                  <TextInput label="Age" name="age" register={register} error={errors.age} />
                  <TextInput label="Phone Number" name="phoneNumber" register={register} error={errors.phoneNumber} />
                </div>
                <div className="flex flex-col gap-4">
                  <TextInput label="Full Name" name="fullName" register={register} error={errors.fullName} />
                  <TextInput label="Room Number" name="roomNumber" register={register} error={errors.roomNumber} />
                </div>
              </div>
            </div>

            <DashedHr className="my-4" />

            <div className="flex justify-between items-center">
              <div className="space-y-8">
                <TextInput label="National ID" name="nationalId" register={register} error={errors.nationalId} />
                <TextInput label="Password" name="password" type="password" register={register} error={errors.password} />
              </div>
              <Textarea label="Information" name="information" register={register} error={errors.information} />
            </div>

            <Button type="submit" varient="primary" className="ml-auto mt-8">Add Doctor</Button>
          </form>
        </Modal>
      </div>

      <TopMenu selectedCount={selectedDocCount} deleteModal={deleteDocModal} setDeleteModal={setDeleteDocModal} />
      <DashedHr />
      <TableTitle />

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p>Loading doctors...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : doctors.length > 0 ? (
          doctors.map((doc, index) => {
            const doctorId = getDoctorId(doc, index);
            console.log(`Rendering Doctor ${index}:`, { 
              originalId: doc.id, 
              finalId: doctorId, 
              name: doc.name, 
              isChecked: selectedDoctorIds.includes(doctorId) 
            });
            
            return (
              <Doctor
                key={doctorId}
                id={doctorId}
                name={doc.name}
                device={doc.device || 0}
                patient={doc.patient || 0}
                usage={doc.usage || 0}
                canceledPatient={doc.canceledPatient || 0}
                isChecked={selectedDoctorIds.includes(doctorId)}
                handleCheck={handleDoctorCheck}
                docUrl={`/doctors/${doc.name.replace(" ", "-")}`}
              />
            );
          })
        ) : (
          <p className="text-gray-500">No doctors available.</p>
        )}
      </div>
    </section>
  );
}