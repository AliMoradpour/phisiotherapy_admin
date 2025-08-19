import { useState } from "react";
import { useParams } from "react-router-dom";

import { doctors } from "../../../constant";
import Button from "../../../UI/Button";
import TextInput from "../../../UI/TextInput";

export default function DoctorProfile() {
  const { doctorName } = useParams();
  const formatedDoctorName = doctorName.replace("-", " ");

  const doctor = doctors.find((d) => d.name === formatedDoctorName);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: doctor?.name || "",
    phone: doctor?.phone || "",
    officePhone: doctor?.officePhone || "",
    location: doctor?.location || "",
  });

  const handleEditToggle = () => {
    if (isEditing) {
      console.log("Saving changes:", formData);
    }
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      name: doctor?.name || "",
      phone: doctor?.phone || "",
      officePhone: doctor?.officePhone || "",
      location: doctor?.location || "",
    });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <section className="mx-8">
      {/* edit doctor */}
      <div className="flex justify-end flex-shrink-0 gap-2">
        {isEditing && (
          <Button varient="secondary" className="flex items-center gap-1" onClick={handleCancel}>
            <span>Cancel</span>
          </Button>
        )}
        <Button varient="primary" className="flex items-center gap-1" onClick={handleEditToggle}>
          {isEditing ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span className="hidden sm:inline">Save Changes</span>
              <span className="sm:hidden">Save</span>
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-5">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                />
              </svg>
              <span className="hidden sm:inline">Edit Doctor</span>
              <span className="sm:hidden">Edit</span>
            </>
          )}
        </Button>
      </div>

      <div className="flex items-center gap-10 max-w-3xl">
        <div>
          <img src="/assets/doctorProfile.jpg" alt="doctor Profile" className="w-50 h-50 object-cover rounded-xl" />
        </div>
        <div className="w-1/2 space-y-8">
          {/* Doctor Name */}
          {isEditing ? (
            <TextInput
              label="Doctor Name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className="w-full"
            />
          ) : (
            <h2 className="text-2xl font-black">{formData.name}</h2>
          )}

          <div className="w-full flex items-center justify-between">
            {/* Phone Number */}
            <div className="flex items-center gap-2">
              <svg width="15" height="16" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0 3.5C0 2.70435 0.316071 1.94129 0.87868 1.37868C1.44129 0.816071 2.20435 0.5 3 0.5H4.372C5.232 0.5 5.982 1.086 6.191 1.92L7.296 6.343C7.38554 6.701 7.36746 7.07746 7.24401 7.42522C7.12055 7.77299 6.89723 8.07659 6.602 8.298L5.309 9.268C5.174 9.369 5.145 9.517 5.183 9.62C5.74738 11.1549 6.6386 12.5487 7.79495 13.7051C8.9513 14.8614 10.3451 15.7526 11.88 16.317C11.983 16.355 12.13 16.326 12.232 16.191L13.202 14.898C13.4234 14.6028 13.727 14.3794 14.0748 14.256C14.4225 14.1325 14.799 14.1145 15.157 14.204L19.58 15.309C20.414 15.518 21 16.268 21 17.129V18.5C21 19.2956 20.6839 20.0587 20.1213 20.6213C19.5587 21.1839 18.7956 21.5 18 21.5H15.75C7.052 21.5 0 14.448 0 5.75V3.5Z"
                  fill="black"
                />
              </svg>
              {isEditing ? (
                <TextInput
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="min-w-32"
                />
              ) : (
                <p>{formData.phone}</p>
              )}
            </div>

            {/* Office Phone */}
            <div className="flex items-center gap-2">
              <svg width="15" height="16" viewBox="0 0 19 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M2 0.75C1.80109 0.75 1.61032 0.829018 1.46967 0.96967C1.32902 1.11032 1.25 1.30109 1.25 1.5C1.25 1.69891 1.32902 1.88968 1.46967 2.03033C1.61032 2.17098 1.80109 2.25 2 2.25V18.75H1.25C1.05109 18.75 0.860322 18.829 0.71967 18.9697C0.579018 19.1103 0.5 19.3011 0.5 19.5C0.5 19.6989 0.579018 19.8897 0.71967 20.0303C0.860322 20.171 1.05109 20.25 1.25 20.25H17.75C17.9489 20.25 18.1397 20.171 18.2803 20.0303C18.421 19.8897 18.5 19.6989 18.5 19.5C18.5 19.3011 18.421 19.1103 18.2803 18.9697C18.1397 18.829 17.9489 18.75 17.75 18.75H17V2.25C17.1989 2.25 17.3897 2.17098 17.5303 2.03033C17.671 1.88968 17.75 1.69891 17.75 1.5C17.75 1.30109 17.671 1.11032 17.5303 0.96967C17.3897 0.829018 17.1989 0.75 17 0.75H2ZM6.5 4.5C6.30109 4.5 6.11032 4.57902 5.96967 4.71967C5.82902 4.86032 5.75 5.05109 5.75 5.25C5.75 5.44891 5.82902 5.63968 5.96967 5.78033C6.11032 5.92098 6.30109 6 6.5 6H8C8.19891 6 8.38968 5.92098 8.53033 5.78033C8.67098 5.63968 8.75 5.44891 8.75 5.25C8.75 5.05109 8.67098 4.86032 8.53033 4.71967C8.38968 4.57902 8.19891 4.5 8 4.5H6.5ZM5.75 8.25C5.75 8.05109 5.82902 7.86032 5.96967 7.71967C6.11032 7.57902 6.30109 7.5 6.5 7.5H8C8.19891 7.5 8.38968 7.57902 8.53033 7.71967C8.67098 7.86032 8.75 8.05109 8.75 8.25C8.75 8.44891 8.67098 8.63968 8.53033 8.78033C8.38968 8.92098 8.19891 9 8 9H6.5C6.30109 9 6.11032 8.92098 5.96967 8.78033C5.82902 8.63968 5.75 8.44891 5.75 8.25ZM6.5 10.5C6.30109 10.5 6.11032 10.579 5.96967 10.7197C5.82902 10.8603 5.75 11.0511 5.75 11.25C5.75 11.4489 5.82902 11.6397 5.96967 11.7803C6.11032 11.921 6.30109 12 6.5 12H8C8.19891 12 8.38968 11.921 8.53033 11.7803C8.67098 11.6397 8.75 11.4489 8.75 11.25C8.75 11.0511 8.67098 10.8603 8.53033 10.7197C8.38968 10.579 8.19891 10.5 8 10.5H6.5ZM10.25 5.25C10.25 5.05109 10.329 4.86032 10.4697 4.71967C10.6103 4.57902 10.8011 4.5 11 4.5H12.5C12.6989 4.5 12.8897 4.57902 13.0303 4.71967C13.171 4.86032 13.25 5.05109 13.25 5.25C13.25 5.44891 13.171 5.63968 13.0303 5.78033C12.8897 5.92098 12.6989 6 12.5 6H11C10.8011 6 10.6103 5.92098 10.4697 5.78033C10.329 5.63968 10.25 5.44891 10.25 5.25ZM11 7.5C10.8011 7.5 10.6103 7.57902 10.4697 7.71967C10.329 7.86032 10.25 8.05109 10.25 8.25C10.25 8.44891 10.329 8.63968 10.4697 8.78033C10.6103 8.92098 10.8011 9 11 9H12.5C12.6989 9 12.8897 8.92098 13.0303 8.78033C13.171 8.63968 13.25 8.44891 13.25 8.25C13.25 8.05109 13.171 7.86032 13.0303 7.71967C12.8897 7.57902 12.6989 7.5 12.5 7.5H11ZM10.25 11.25C10.25 11.0511 10.329 10.8603 10.4697 10.7197C10.6103 10.579 10.8011 10.5 11 10.5H12.5C12.6989 10.5 12.8897 10.579 13.0303 10.7197C13.171 10.8603 13.25 11.0511 13.25 11.25C13.25 11.4489 13.171 11.6397 13.0303 11.7803C12.8897 11.921 12.6989 12 12.5 12H11C10.8011 12 10.6103 11.921 10.4697 11.7803C10.329 11.6397 10.25 11.4489 10.25 11.25ZM6.5 18V15.75C6.5 15.5511 6.57902 15.3603 6.71967 15.2197C6.86032 15.079 7.05109 15 7.25 15H11.75C11.9489 15 12.1397 15.079 12.2803 15.2197C12.421 15.3603 12.5 15.5511 12.5 15.75V18C12.5 18.1989 12.421 18.3897 12.2803 18.5303C12.1397 18.671 11.9489 18.75 11.75 18.75H7.25C7.05109 18.75 6.86032 18.671 6.71967 18.5303C6.57902 18.3897 6.5 18.1989 6.5 18Z"
                  fill="black"
                />
              </svg>
              {isEditing ? (
                <TextInput
                  label="Office Phone"
                  value={formData.officePhone}
                  onChange={(e) => handleInputChange("officePhone", e.target.value)}
                  className="min-w-32"
                />
              ) : (
                <p>{formData.officePhone}</p>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2">
            <span>
              <svg width="15" height="19" viewBox="0 0 17 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.79 20.351L7.86 20.391L7.888 20.407C7.99903 20.467 8.12327 20.4985 8.2495 20.4985C8.37573 20.4985 8.49997 20.467 8.611 20.407L8.639 20.392L8.71 20.351C9.10112 20.1191 9.48276 19.8716 9.854 19.609C10.8151 18.9305 11.713 18.1667 12.537 17.327C14.481 15.337 16.5 12.347 16.5 8.5C16.5 6.31196 15.6308 4.21354 14.0836 2.66637C12.5365 1.11919 10.438 0.25 8.25 0.25C6.06196 0.25 3.96354 1.11919 2.41637 2.66637C0.869194 4.21354 0 6.31196 0 8.5C0 12.346 2.02 15.337 3.963 17.327C4.78664 18.1667 5.68427 18.9304 6.645 19.609C7.01657 19.8716 7.39854 20.1191 7.79 20.351ZM8.25 11.5C9.04565 11.5 9.80871 11.1839 10.3713 10.6213C10.9339 10.0587 11.25 9.29565 11.25 8.5C11.25 7.70435 10.9339 6.94129 10.3713 6.37868C9.80871 5.81607 9.04565 5.5 8.25 5.5C7.45435 5.5 6.69129 5.81607 6.12868 6.37868C5.56607 6.94129 5.25 7.70435 5.25 8.5C5.25 9.29565 5.56607 10.0587 6.12868 10.6213C6.69129 11.1839 7.45435 11.5 8.25 11.5Z"
                  fill="black"
                />
              </svg>
            </span>
            {isEditing ? (
              <TextInput
                label="Location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="flex-1"
              />
            ) : (
              <p>{formData.location}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
