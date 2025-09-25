import { useParams } from "react-router-dom";
import Button from "../../../../UI/Button"

export default function PatientInfo() {
  const {patientId} = useParams();

  return (
    <section className="mx-8">
      {/* Edit Patient */}
      <div className="flex justify-end mb-16">
        <Button varient="primary" className="inline-flex items-center justify-center gap-1" onClick={() => {}}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M5.43278 13.9171L6.69478 10.7621C6.89592 10.2594 7.197 9.80289 7.57978 9.42006L14.4998 2.50206C14.8976 2.10423 15.4372 1.88074 15.9998 1.88074C16.5624 1.88074 17.102 2.10423 17.4998 2.50206C17.8976 2.89988 18.1211 3.43945 18.1211 4.00206C18.1211 4.56467 17.8976 5.10423 17.4998 5.50206L10.5798 12.4201C10.1968 12.8031 9.73978 13.1051 9.23678 13.3061L6.08278 14.5681C5.99191 14.6044 5.89237 14.6133 5.7965 14.5937C5.70062 14.574 5.61263 14.5266 5.54342 14.4574C5.47421 14.3882 5.42684 14.3002 5.40717 14.2043C5.3875 14.1085 5.39641 14.0089 5.43278 13.9181V13.9171Z"
              fill="white"
            />
            <path
              d="M3.5 5.75C3.5 5.06 4.06 4.5 4.75 4.5H10C10.1989 4.5 10.3897 4.42098 10.5303 4.28033C10.671 4.13968 10.75 3.94891 10.75 3.75C10.75 3.55109 10.671 3.36032 10.5303 3.21967C10.3897 3.07902 10.1989 3 10 3H4.75C4.02065 3 3.32118 3.28973 2.80546 3.80546C2.28973 4.32118 2 5.02065 2 5.75V15.25C2 15.9793 2.28973 16.6788 2.80546 17.1945C3.32118 17.7103 4.02065 18 4.75 18H14.25C14.9793 18 15.6788 17.7103 16.1945 17.1945C16.7103 16.6788 17 15.9793 17 15.25V10C17 9.80109 16.921 9.61032 16.7803 9.46967C16.6397 9.32902 16.4489 9.25 16.25 9.25C16.0511 9.25 15.8603 9.32902 15.7197 9.46967C15.579 9.61032 15.5 9.80109 15.5 10V15.25C15.5 15.94 14.94 16.5 14.25 16.5H4.75C4.06 16.5 3.5 15.94 3.5 15.25V5.75Z"
              fill="white"
            />
          </svg>
          Edit Patient
        </Button>
      </div>

      <div className="flex items-center justify-between">
        {/* patient info */}
        <div></div>

        {/* last appoinment */}
        <div>
          <h4 className="font-bold text-xl">last Session:</h4>
          <div className="flex items-center gap-4 bg-green-100 p-2">
            <p>Appoinment</p>
            <p>18th khordad 1404</p>
            <span className="w-8 h-8 rounded-full bg-yellow-200">
              <p className="w-full h-full flex items-center justify-center">5</p>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}