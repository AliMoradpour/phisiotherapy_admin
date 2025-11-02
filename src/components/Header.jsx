import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import MoveBack from "../UI/MoveBack";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import DashedHr from "../UI/DashedHr";
import TextInput from "../UI/TextInput";
import { pageTitle } from "../constant";
import {
  fetchQuestions as fetchAdminQuestions,
  updateQuestions,
  checkCurrentSubscription,
} from "../redux/slices/adminSlice";
import {
  fetchDoctorProfile,
  fetchDoctorQuestions,
} from "../redux/slices/doctorSlice";
import fixProfilePhoto from "../utils/fixProfilePhoto";

// Questions Modal Component
const QuestionsModal = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  // Get questions from appropriate slice based on role
  const { questions: adminQuestions, questionsLoading: adminLoading } =
    useSelector((state) => state.admin);
  const { questions: doctorQuestions, questionsLoading: doctorLoading } =
    useSelector((state) => state.doctor);

  const questions = role === "doctor" ? doctorQuestions : adminQuestions;
  const questionsLoading = role === "doctor" ? doctorLoading : adminLoading;
  const isReadOnly = role === "doctor";

  const [localQuestions, setLocalQuestions] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (open) {
      if (role === "doctor") {
        dispatch(fetchDoctorQuestions());
      } else {
        dispatch(fetchAdminQuestions());
      }
    }
  }, [open, dispatch, role]);

  useEffect(() => {
    if (questions) {
      if (Array.isArray(questions)) {
        setLocalQuestions(questions);
      } else if (questions.questions && Array.isArray(questions.questions)) {
        setLocalQuestions(questions.questions);
      }
    }
  }, [questions]);

  const handleAddQuestion = (data) => {
    if (data.question?.trim()) {
      setLocalQuestions([...localQuestions, data.question.trim()]);
      reset();
      setIsEditing(true);
    }
  };

  const handleDeleteQuestion = (index) => {
    setLocalQuestions(localQuestions.filter((_, i) => i !== index));
    setIsEditing(true);
  };

  const handleSave = async () => {
    await dispatch(updateQuestions(localQuestions));
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (questions) {
      if (Array.isArray(questions)) {
        setLocalQuestions(questions);
      } else if (questions.questions && Array.isArray(questions.questions)) {
        setLocalQuestions(questions.questions);
      }
    }
    reset();
    setIsEditing(false);
  };

  const handleClose = () => {
    if (isEditing && !isReadOnly) {
      if (
        window.confirm(
          "You have unsaved changes. Are you sure you want to close?"
        )
      ) {
        handleCancel();
        onClose();
      }
    } else {
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Doctor Treatment Questions"
      size="full"
    >
      <div className="max-h-[70vh] overflow-y-auto -m-6 p-6">
        {questionsLoading ? (
          <div className="flex flex-col justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-500">Loading questions...</p>
          </div>
        ) : (
          <>
            {/* Add New Question - Only for non-doctors */}
            {!isReadOnly && (
              <>
                <div className="pb-6 space-y-3">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    Add New Question
                  </h4>
                  <form
                    onSubmit={handleSubmit(handleAddQuestion)}
                    className="flex gap-2"
                  >
                    <div className="flex-1">
                      <TextInput
                        label="Treatment Question"
                        name="question"
                        type="text"
                        register={register}
                        error={errors.question}
                        placeholder="Enter your question here..."
                      />
                    </div>
                    <Button
                      type="submit"
                      varient="primary"
                      className="flex items-center gap-2 self-end mb-5"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-4 h-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4.5v15m7.5-7.5h-15"
                        />
                      </svg>
                      Add
                    </Button>
                  </form>
                </div>

                {/* Action Buttons - Only for non-doctors */}
                {isEditing && (
                  <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
                    <Button
                      onClick={handleSave}
                      className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-all font-medium shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.5 12.75l6 6 9-13.5"
                        />
                      </svg>
                      Save Changes
                    </Button>
                    <Button
                      onClick={handleCancel}
                      className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-all font-medium shadow-sm hover:shadow-md flex items-center justify-center gap-2"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      Cancel
                    </Button>
                  </div>
                )}

                <DashedHr className="mb-8" />
              </>
            )}

            {/* Questions List */}
            <div className="space-y-3 mb-6">
              {localQuestions.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-12 h-12 mx-auto text-gray-400 mb-3"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                    />
                  </svg>
                  <p className="text-gray-500 font-medium">
                    No questions available yet
                  </p>
                  {!isReadOnly && (
                    <p className="text-sm text-gray-400 mt-1">
                      Add your first question above
                    </p>
                  )}
                </div>
              ) : (
                localQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="group flex items-start justify-between gap-4 border border-gray-200 rounded-lg p-4 bg-white"
                  >
                    <div className="flex gap-3 flex-1">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
                        {index + 1}
                      </span>
                      <p className="text-gray-800 flex-1 leading-relaxed">
                        {question}
                      </p>
                    </div>
                    {!isReadOnly && (
                      <Button
                        onClick={() => handleDeleteQuestion(index)}
                        className="opacity-0 group-hover:opacity-100 flex-shrink-0 text-red-500 hover:text-red-700 transition-all p-1.5 hover:bg-red-50 rounded-lg"
                        title="Delete question"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                          />
                        </svg>
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

// User Dropdown Component
const UserDropdown = ({ isOpen, onClose, onOpenQuestions }) => {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const { username, role, clinicId, doctorId } = useSelector(
    (state) => state.auth
  );
  const { currentSubscription } = useSelector((state) => state.admin);
  const { profile } = useSelector((state) => state.doctor);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getRoleBadgeColor = () => {
    switch (role) {
      case "admin":
        return "bg-purple-800 text-purple-50";
      case "doctor":
        return "bg-blue-800 text-blue-50";
      default:
        return "bg-gray-800 text-gray-100";
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden animate-slideDown"
    >
      {/* User Profile Section */}
      <div className="p-5 bg-gray-200">
        <div className="flex items-start gap-4">
          <div className="relative">
            <img
              src={
                role === "doctor"
                  ? fixProfilePhoto(profile.profile_photo)
                  : "/assets/admin.jpg"
              }
              alt="Profile"
              className="w-16 h-16 rounded-full border-2 border-white"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-lg text-gray-900 truncate">
              {role === "doctor" && (
                <span className="text-sm font-normal text-gray-500">Dr. </span>
              )}
              {username}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getRoleBadgeColor()}`}
              >
                {role?.toUpperCase()}
              </span>
            </div>
            <div className="mt-2 space-y-1">
              {clinicId && (
                <p className="text-xs text-gray-600 flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  Clinic ID:{" "}
                  <span className="font-medium text-gray-800">{clinicId}</span>
                </p>
              )}
              {doctorId && (
                <p className="text-xs text-gray-600 flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  Doctor ID:{" "}
                  <span className="font-medium text-gray-800">{doctorId}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Info - Only for Admin */}
      {role !== "doctor" && (
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-semibold text-sm mb-3 text-gray-700 flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 text-blue-500"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
              />
            </svg>
            Subscription Status
          </h4>
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3.5 border border-blue-100">
            {currentSubscription ? (
              <>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Plan:</span>
                  <span className="font-bold text-blue-600 text-sm">
                    {currentSubscription.plan_name || "Premium"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Valid until:</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatDate(currentSubscription.end_date)}
                  </span>
                </div>
              </>
            ) : (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">
                  No active subscription
                </p>
                <button
                  className="text-xs text-blue-600 hover:underline font-medium"
                  onClick={() => {
                    navigate("/subscription");
                    onClose();
                  }}
                >
                  View Plans →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Treatment Questions Button */}
      <div className="p-4">
        <Button
          onClick={() => {
            onOpenQuestions();
            onClose();
          }}
          className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors group"
        >
          <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-5 h-5 text-blue-600"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
              />
            </svg>
          </div>
          <span className="text-sm font-medium">Treatment Questions</span>
        </Button>
      </div>
    </div>
  );
};

// User Info Component
export const UserInfo = () => {
  const dispatch = useDispatch();
  const { username, role } = useSelector((state) => state.auth);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);
  const { profile, isLoading } = useSelector((state) => state.doctor);

  // Fetch current subscription on mount - Only for non-doctors
  useEffect(() => {
    if (role !== "doctor") {
      dispatch(checkCurrentSubscription());
    }
    dispatch(fetchDoctorProfile());
  }, [dispatch, role]);

  return (
    <div className="relative">
      <div className="flex items-center gap-4">
        {/* Date/Time Display */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="w-5 h-5 text-gray-600"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          <p className="text-sm font-medium text-gray-700" dir="rtl">
            {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* User Avatar & Dropdown Trigger */}
        <div
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-3 cursor-pointer px-3 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 border border-transparent group"
        >
          <div className="text-right">
            <p className="font-semibold text-sm text-gray-900">
              {role === "doctor" && (
                <span className="text-xs font-normal text-gray-500">Dr. </span>
              )}
              {username}
            </p>
            <p className="text-xs text-gray-500 capitalize">{role}</p>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m19.5 8.25-7.5 7.5-7.5-7.5"
            />
          </svg>
          <img
            src={
              role === "doctor"
                ? fixProfilePhoto(profile.profile_photo)
                : "/assets/admin.jpg"
            }
            alt="User avatar"
            className="w-10 h-10 rounded-full border-2 border-gray-200"
          />
        </div>
      </div>

      <UserDropdown
        isOpen={isDropdownOpen}
        onClose={() => setIsDropdownOpen(false)}
        onOpenQuestions={() => setIsQuestionsModalOpen(true)}
      />

      <QuestionsModal
        open={isQuestionsModalOpen}
        onClose={() => setIsQuestionsModalOpen(false)}
      />
    </div>
  );
};

// Main Header Component
export default function Header() {
  const { pathname } = useLocation();
  const { doctorId } = useParams();
  const { patientId } = useParams();

  let title = pageTitle[pathname];

  if (doctorId) title = "Doctor Profile";
  if (patientId) title = "Patient Profile";

  return (
    <header className="col-span-3 m-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-bold text-2xl text-gray-900">{title}</h2>
          <MoveBack />
        </div>
        <UserInfo />
      </div>
    </header>
  );
}
