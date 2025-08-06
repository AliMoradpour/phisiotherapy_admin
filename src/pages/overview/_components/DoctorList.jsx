import { Link } from "react-router-dom";
import Doctor from "../../../components/Doctor";
import { useState } from "react";

export default function DoctorList() {
  const [isChecked, setIsChecked] = useState(false);
  return (
    <div>
      <div className="flex justify-between">
        <h2 className="text-xl font-bold">Doctors</h2>
        <Link to={"/doctors"} className="flex items-center text-xs">
          View All
          <svg width="18" height="19" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              opacity="0.4"
              d="M13.2301 9.01953L8.18005 12.8095V18.4195C8.18005 19.3795 9.34005 19.8595 10.0201 19.1795L15.2001 13.9995C16.0301 13.1695 16.0301 11.8195 15.2001 10.9895L13.2301 9.01953Z"
              fill="#171717"
            />
            <path
              d="M8.18005 6.57993V12.8099L13.2301 9.01993L10.0201 5.80993C9.34005 5.13993 8.18005 5.61993 8.18005 6.57993Z"
              fill="#171717"
            />
          </svg>
        </Link>
      </div>

      <div>
        <Doctor
          name="John Smith"
          device={5}
          patient={150}
          usage={25}
          isChecked={isChecked}
          handleCheck={() => setIsChecked(!isChecked)}
        />
      </div>
    </div>
  );
}
