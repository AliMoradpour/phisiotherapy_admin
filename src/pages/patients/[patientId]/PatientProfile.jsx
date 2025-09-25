import PatientInfo from "./_components/PatientInfo";
import SessionUI from "./_components/SessionUI";


const PatientProfile = () => {
  return (
    <>
      <div className="mb-12">
        <PatientInfo />
      </div>
      <SessionUI />
    </>
  );
};

export default PatientProfile;
