import PatientInfo from "./_components/PatientInfo";
import TreatmentFlow from "./_components/TreatmentFlow"; 

const PatientProfile = () => {
  return (
    <>
           {" "}
      <div className="mb-12">
                <PatientInfo />     {" "}
      </div>
      <TreatmentFlow />   {" "}
    </>
  );
};

export default PatientProfile;
