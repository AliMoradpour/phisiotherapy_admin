import { useState } from "react";
import TopMenu from "./_components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import DoctorTitle from "../../UI/DoctorsTitle";
import { doctors } from "../../constant";

export default function Doctors() {
  const [addDoctor, setAddDoctor] = useState(false);
  const [deleteDocModal, setDeleteDocModal] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState([]);

  const handleDoctorCheck = (doctorId) => {
    setSelectedDoctorIds((prevIds) => {
      if (prevIds.includes(doctorId)) {
        return prevIds.filter((id) => id !== doctorId);
      } else {
        return [...prevIds, doctorId];
      }
    });
  };

  const selectedDocCount = selectedDoctorIds.length;

  return (
    <section className="px-8 h-full flex flex-col">
      {/* add doctor */}
      <div className="flex justify-end">
        <Modal open={addDoctor} onClose={() => setAddDoctor(false)} title="Add New Doctor" size="lg">
          Add Doctor
        </Modal>
        <Button varient="primary" className="flex items-center gap-1" onClick={() => setAddDoctor(true)}>
          <svg width="20" height="20" viewBox="0 0 25 26" fill="none" xmlns="http://www.w3.org/2000/svg">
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
              d="M9.21751 23.2411H15.3625C20.4833 23.2411 22.5317 21.1928 22.5317 16.072V9.92698C22.5317 4.80615 20.4833 2.75781 15.3625 2.75781H9.21751C4.09667 2.75781 2.04834 4.80615 2.04834 9.92698V16.072C2.04834 21.1928 4.09667 23.2411 9.21751 23.2411Z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Add Doctor
        </Button>
      </div>

      <TopMenu selectedDoc={selectedDocCount} deleteDocModal={deleteDocModal} setDeleteDocModal={setDeleteDocModal} />

      <DashedHr />

      <DoctorTitle />

      {/* Scrollable doctors list container */}
      <div className="flex-1 overflow-y-auto mb-32 bg-gray-50 rounded-lg">
        {doctors.map((doc) => (
          <Doctor
            key={doc.id}
            name={doc.name}
            device={8}
            patient={150}
            usage={25}
            canceledPatient={25}
            isChecked={selectedDoctorIds.includes(doc.id)}
            handleCheck={() => handleDoctorCheck(doc.id)}
          />
        ))}
      </div>
    </section>
  );
}
