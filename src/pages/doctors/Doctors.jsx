import { useState } from "react";
import TopMenu from "../../components/TopMenu";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";
import DashedHr from "../../UI/DashedHr";
import Doctor from "../../components/Doctor";
import DoctorTitle from "../../UI/DoctorsTitle";
import { doctors } from "../../constant";
import TextInput from "../../UI/TextInput";
import Textarea from "../../UI/Textarea";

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
    <section className="px-8 h-full flex flex-col overflow-hidden" style={{ height: "calc(100vh - 80px)" }}>
      {/* add doctor */}
      <div className="flex justify-end flex-shrink-0">
        <Modal open={addDoctor} onClose={() => setAddDoctor(false)} title="Add New Doctor" size="lg">
          <div className="px-5">
            {/* Top Section */}
            <div className="flex items-center justify-center gap-6">
              {/* Profile Image Upload */}
              <label className="w-30 h-28 border-2 border-black/40 rounded-2xl flex flex-col items-center justify-end cursor-pointer">
                <svg width="43" height="42" viewBox="0 0 43 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="0.552979" y="0.188477" width="41.5371" height="41.5371" rx="5" fill="#121212" />
                  <path
                    d="M21.3229 11.0674V30.847M31.2127 20.9572H11.4331"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-gray-400 text-xs mb-2 mt-4">Profile Image</span>
                <input type="file" className="hidden" accept="image/*" />
              </label>

              {/* Input fields */}
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center justify-center gap-4">
                  <TextInput label={"Age"} />
                  <TextInput label={"Phone Number"} />
                </div>
                <div className="flex flex-col items-center justify-center gap-4">
                  <TextInput label={"Full Name"} />
                  <TextInput label={"Room Number"} />
                </div>
              </div>
            </div>

            <DashedHr className="my-4" />

            {/* Information Box */}
            <div className="flex justify-between items-center">
              <div className="space-y-8">
                <TextInput label={"National ID"} />
                <TextInput label={"Password"} type="password" />
              </div>
              <Textarea name="information" />
            </div>
          </div>

          <Button varient="primary" className="ml-auto mt-8 flex items-center gap-2">
            Next Step
            <svg width="20" height="20" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M17.75 8.75L21.5 12.5M21.5 12.5L17.75 16.25M21.5 12.5H3.5"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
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
          <span className="hidden sm:inline">Add Doctor</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      <div className="flex-shrink-0">
        <TopMenu selectedDoc={selectedDocCount} deleteDocModal={deleteDocModal} setDeleteDocModal={setDeleteDocModal} />
      </div>

      <div className="flex-shrink-0">
        <DashedHr />
      </div>

      <div className="flex-shrink-0">
        <DoctorTitle />
      </div>

      {/* Scrollable doctors list container with proper height calculation */}
      <div className="flex-1 overflow-y-auto bg-gray-50 rounded-lg">
        <div className="space-y-2 p-4 pb-20">
          {doctors && doctors.length > 0 ? (
            doctors.map((doc) => (
              <Doctor
                key={doc.id}
                name={doc.name}
                device={8}
                patient={150}
                usage={25}
                canceledPatient={25}
                isChecked={selectedDoctorIds.includes(doc.id)}
                handleCheck={() => handleDoctorCheck(doc.id)}
                docUrl={`/doctors/${doc.name.replace(" ", "-")}`}
              />
            ))
          ) : (
            <div className="flex items-center justify-center h-32 text-gray-500">
              <p>There is No Doctor Available!</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
