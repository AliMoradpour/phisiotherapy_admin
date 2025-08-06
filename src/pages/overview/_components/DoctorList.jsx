import Doctor from "../../../components/Doctor";
import { useState } from "react";

export default function DoctorList() {
  const [isChecked, setIsChecked] = useState(false);
  return (
    <div>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((doctor, index) => (
          <div key={index}>
            <Doctor
              name="John Smith"
              device={5}
              patient={150}
              usage={25}
              isChecked={isChecked}
              handleCheck={() => setIsChecked(!isChecked)}
            />
            <hr className="opacity-20"/>
          </div>
        ))}
    </div>
  );
}
