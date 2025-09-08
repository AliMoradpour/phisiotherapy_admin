import { useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { updateDoctor } from "../../../redux/slices/adminSlice"; // import your thunk
import Button from "../../../UI/Button";
import TextInput from "../../../UI/TextInput";

export default function DoctorProfile() {
  const { doctorName } = useParams();
  const dispatch = useDispatch();
  const doctors = useSelector((state) => state.admin.doctors); // get doctors from redux
  const doctor = doctors.find((d) => d.name === doctorName);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: doctor?.name || "",
    lastname: doctor?.lastname || "",
    social_security_number: doctor?.social_security_number || "",
    specialization: doctor?.specialization || "",
    phone_number_office: doctor?.phone_number_office || "",
    username: doctor?.username || "",
    password: doctor?.password || "",
    profile_photo: doctor?.profile_photo || "",
  });
  const [loading, setLoading] = useState(false);

  const handleEditToggle = async () => {
    if (isEditing) {
      try {
        setLoading(true);
        await dispatch(updateDoctor({ doctorId: doctor.id, formData })).unwrap();
        alert("Doctor updated successfully!");
        setIsEditing(false);
      } catch (err) {
        console.error(err);
        alert(err || "Failed to update doctor");
      } finally {
        setLoading(false);
      }
    } else {
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: doctor?.name || "",
      lastname: doctor?.lastname || "",
      social_security_number: doctor?.social_security_number || "",
      specialization: doctor?.specialization || "",
      phone_number_office: doctor?.phone_number_office || "",
      username: doctor?.username || "",
      password: doctor?.password || "",
      profile_photo: doctor?.profile_photo || "",
    });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <section className="mx-8">
      <div className="flex justify-end flex-shrink-0 gap-2">
        {isEditing && (
          <Button varient="secondary" className="flex items-center gap-1" onClick={handleCancel}>
            <span>Cancel</span>
          </Button>
        )}
        <Button varient="primary" className="flex items-center gap-1" onClick={handleEditToggle} disabled={loading}>
          {isEditing ? (
            <>
              <span className="hidden sm:inline">{loading ? "Saving..." : "Save Changes"}</span>
              <span className="sm:hidden">{loading ? "Saving..." : "Save"}</span>
            </>
          ) : (
            <span className="hidden sm:inline">Edit Doctor</span>
          )}
        </Button>
      </div>

      <div className="flex items-center gap-10 max-w-3xl mt-6">
        <div>
          <img
            src={formData.profile_photo || "/assets/doctorProfile.jpg"}
            alt="doctor Profile"
            className="w-50 h-50 object-cover rounded-xl"
          />
        </div>
        <div className="w-1/2 space-y-8">
          {isEditing ? (
            <>
              <TextInput
                label="First Name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Last Name"
                value={formData.lastname}
                onChange={(e) => handleInputChange("lastname", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Social Security Number"
                value={formData.social_security_number}
                onChange={(e) => handleInputChange("social_security_number", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Specialization"
                value={formData.specialization}
                onChange={(e) => handleInputChange("specialization", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Office Phone"
                value={formData.phone_number_office}
                onChange={(e) => handleInputChange("phone_number_office", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Username"
                value={formData.username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
              <TextInput
                label="Profile Photo URL"
                value={formData.profile_photo}
                onChange={(e) => handleInputChange("profile_photo", e.target.value)}
                register={() => ({})}
                className="w-full"
              />
            </>
          ) : (
            <div className="space-y-8">
              <h2 className="text-2xl font-black">
                Hello Dr.
                <span className="text-sm font-normal">
                  {formData.name} {formData.lastname}
                </span>
              </h2>
              <p>
                <svg width="12" height="13" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M0 3.5C0 2.70435 0.316071 1.94129 0.87868 1.37868C1.44129 0.816071 2.20435 0.5 3 0.5H4.372C5.232 0.5 5.982 1.086 6.191 1.92L7.296 6.343C7.38554 6.701 7.36746 7.07746 7.24401 7.42522C7.12055 7.77299 6.89723 8.07659 6.602 8.298L5.309 9.268C5.174 9.369 5.145 9.517 5.183 9.62C5.74738 11.1549 6.6386 12.5487 7.79495 13.7051C8.9513 14.8614 10.3451 15.7526 11.88 16.317C11.983 16.355 12.13 16.326 12.232 16.191L13.202 14.898C13.4234 14.6028 13.727 14.3794 14.0748 14.256C14.4225 14.1325 14.799 14.1145 15.157 14.204L19.58 15.309C20.414 15.518 21 16.268 21 17.129V18.5C21 19.2956 20.6839 20.0587 20.1213 20.6213C19.5587 21.1839 18.7956 21.5 18 21.5H15.75C7.052 21.5 0 14.448 0 5.75V3.5Z"
                    fill="black"
                  />
                </svg>
                {formData.phone_number_office}
              </p>
              <p>
                <svg width="12" height="16" viewBox="0 0 17 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7.79 20.351L7.86 20.391L7.888 20.407C7.99903 20.467 8.12327 20.4985 8.2495 20.4985C8.37573 20.4985 8.49997 20.467 8.611 20.407L8.639 20.392L8.71 20.351C9.10112 20.1191 9.48276 19.8716 9.854 19.609C10.8151 18.9305 11.713 18.1667 12.537 17.327C14.481 15.337 16.5 12.347 16.5 8.5C16.5 6.31196 15.6308 4.21354 14.0836 2.66637C12.5365 1.11919 10.438 0.25 8.25 0.25C6.06196 0.25 3.96354 1.11919 2.41637 2.66637C0.869194 4.21354 0 6.31196 0 8.5C0 12.346 2.02 15.337 3.963 17.327C4.78664 18.1667 5.68427 18.9304 6.645 19.609C7.01657 19.8716 7.39854 20.1191 7.79 20.351ZM8.25 11.5C9.04565 11.5 9.80871 11.1839 10.3713 10.6213C10.9339 10.0587 11.25 9.29565 11.25 8.5C11.25 7.70435 10.9339 6.94129 10.3713 6.37868C9.80871 5.81607 9.04565 5.5 8.25 5.5C7.45435 5.5 6.69129 5.81607 6.12868 6.37868C5.56607 6.94129 5.25 7.70435 5.25 8.5C5.25 9.29565 5.56607 10.0587 6.12868 10.6213C6.69129 11.1839 7.45435 11.5 8.25 11.5Z"
                    fill="black"
                  />
                </svg>
                {formData.username}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
