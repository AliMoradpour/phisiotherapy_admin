import * as yup from "yup";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";

import Modal from "../../../../UI/Modal";
import Button from "../../../../UI/Button";
import SelectInput from "../../../../UI/SelectInput";

const schema = yup.object({});

export default function SessionUI() {
  const [selectedSession, setSelectedSession] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(2);

  const {
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  // Extended sample session data (simulating 25 sessions)
  const allSessionsData = [
    ...Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      date: `Session ${i + 1}`,
      status: i < 12 ? "Completed" : i < 18 ? `${24 + (i - 12) * 12}h Predicted` : "Scheduled",
      isActive: false,
    })),
  ];

  // Pagination settings
  const SESSIONS_PER_PAGE = 7; // Show 7 sessions at a time for optimal spacing
  const totalPages = Math.ceil(allSessionsData.length / SESSIONS_PER_PAGE);

  // Get current page sessions
  const getCurrentPageSessions = () => {
    const startIndex = currentPage * SESSIONS_PER_PAGE;
    return allSessionsData.slice(startIndex, startIndex + SESSIONS_PER_PAGE);
  };

  const currentSessions = getCurrentPageSessions();

  // Sample session details
  const sessionDetails = {};
  allSessionsData.forEach((session) => {
    sessionDetails[session.id] = {
      text:
        session.status === "Completed"
          ? `Session ${session.id} completed successfully`
          : session.status.includes("Predicted")
          ? `Upcoming session - estimated completion time`
          : `Scheduled session - awaiting confirmation`,
      score: session.status === "Completed" ? Math.floor(Math.random() * 20) + 80 : null,
      images: session.status === "Completed" ? [`session${session.id}-1.jpg`, `session${session.id}-2.jpg`] : [],
    };
  });

  const handleSessionClick = (session) => {
    setSelectedSession(session);
  };

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      setSelectedSession(null);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      setSelectedSession(null);
    }
  };

  const goToPage = (pageIndex) => {
    setCurrentPage(pageIndex);
    setSelectedSession(null);
  };

  // Calculate progress percentage
  const completedSessions = allSessionsData.filter((s) => s.status === "Completed").length;
  const progressPercentage = (completedSessions / allSessionsData.length) * 100;

  return (
    <div className="w-full mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Overall Progress Summary */}
      <div className="mb-6 bg-white rounded-lg p-4 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold text-gray-800">Session Progress</h3>
          <span className="text-sm text-gray-600">
            {completedSessions} of {allSessionsData.length} completed
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-teal-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}></div>
        </div>
        <div className="text-xs text-gray-500 mt-1">{Math.round(progressPercentage)}% Complete</div>
      </div>

      {/* Sessions Navigation */}
      <div className="mb-6 sm:mb-8">
        {/* Mobile Layout */}
        <div className="block lg:hidden">
          {/* Page Navigation - Mobile */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={prevPage}
                disabled={currentPage === 0}
                className="flex items-center text-teal-600 hover:text-teal-700 text-xs disabled:text-gray-400 disabled:cursor-not-allowed">
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>
              <span className="text-xs text-gray-600">
                Page {currentPage + 1} of {totalPages}
              </span>
              <button
                onClick={nextPage}
                disabled={currentPage === totalPages - 1}
                className="flex items-center text-teal-600 hover:text-teal-700 text-xs disabled:text-gray-400 disabled:cursor-not-allowed">
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>

            {/* Add Session Button - Mobile */}
            <Button variant="primary" className="flex items-center text-sm" onClick={() => setShowModal(true)}>
              <Plus size={16} className="mr-1" />
              Add
            </Button>
          </div>

          {/* Sessions Grid - Mobile */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {currentSessions.map((session) => (
              <div key={session.id} className="text-center">
                <button
                  onClick={() => handleSessionClick(session)}
                  className={`w-full px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm ${
                    selectedSession?.id === session.id
                      ? "bg-teal-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}>
                  {session.date}
                </button>
                <div className="text-xs text-gray-500 mt-1 truncate">{session.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:block">
          {/* Page Navigation - Desktop */}
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={prevPage}
              disabled={currentPage === 0}
              className="flex items-center text-teal-600 hover:text-teal-700 text-sm disabled:text-gray-400 disabled:cursor-not-allowed">
              <ChevronLeft size={16} className="mr-1" />
              Previous Sessions
            </button>

            {/* Page Dots */}
            <div className="flex items-center space-x-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => goToPage(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === currentPage ? "bg-teal-500" : "bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextPage}
              disabled={currentPage === totalPages - 1}
              className="flex items-center text-teal-600 hover:text-teal-700 text-sm disabled:text-gray-400 disabled:cursor-not-allowed">
              Next Sessions
              <ChevronRight size={16} className="ml-1" />
            </button>
          </div>

          {/* Session Progress Indicator */}
          <div className="relative">
            {/* Continuous Progress Line */}
            <div className="absolute top-[4.9%] left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-teal-500 to-gray-300"></div>

            {/* Progress Elements Container */}
            <div className="flex items-start justify-between relative">
              {/* Sessions */}
              {currentSessions.map((session, index) => {
                const isCompleted = session.status === "Completed";
                const isPredicted = session.status.includes("Predicted");

                return (
                  <div key={session.id} className="flex flex-col items-center relative">
                    {/* Progress Marker */}
                    <div
                      className={`w-3 h-3 rounded-full mb-4 relative z-10 transition-colors duration-200 ${
                        isCompleted ? "bg-teal-500" : isPredicted ? "bg-yellow-400" : "bg-gray-300"
                      }`}></div>
                    {/* Session Button */}
                    <div className="text-center">
                      <button
                        onClick={() => handleSessionClick(session)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 min-w-max ${
                          selectedSession?.id === session.id
                            ? "bg-teal-600 text-white"
                            : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                        }`}>
                        {session.date}
                      </button>
                      <div className="text-xs text-gray-500 mt-1">{session.status}</div>
                    </div>
                  </div>
                );
              })}

              {/* Add Session Button - only show on last page */}
              {currentPage === totalPages - 1 && (
                <div className="flex flex-col items-center relative">
                  {/* Progress Marker */}
                  <div className="w-3 h-3 bg-gray-300 rounded-full mb-4 relative z-10"></div>
                  {/* Button */}
                  <Button
                    variant="primary"
                    className="flex flex-col justify-center items-center min-w-max bg-teal-500 text-white"
                    onClick={() => setShowModal(true)}>
                    <Plus size={16} className="mb-1" />
                    <span className="text-xs">Add Session</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Session Range Indicator */}
          <div className="text-center text-xs text-gray-500 mt-4">
            Showing sessions {currentPage * SESSIONS_PER_PAGE + 1} -{" "}
            {Math.min((currentPage + 1) * SESSIONS_PER_PAGE, allSessionsData.length)} of {allSessionsData.length}
          </div>
        </div>
      </div>

      {/* Session Details */}
      {selectedSession && (
        <div className="mt-6 sm:mt-8">
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Session Info Box */}
            <div className="bg-black text-white p-4 sm:p-6 rounded-lg flex-1 lg:max-w-md">
              <h3 className="text-lg sm:text-xl font-bold mb-4">{selectedSession.date}</h3>
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row">
                  <span className="text-gray-300 sm:min-w-20">Status:</span>
                  <span className="sm:ml-2">{selectedSession.status}</span>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <span className="text-gray-300 sm:min-w-20">Details:</span>
                  <span className="sm:ml-2 break-words">{sessionDetails[selectedSession.id]?.text}</span>
                </div>
                {sessionDetails[selectedSession.id]?.score && (
                  <div className="flex flex-col sm:flex-row">
                    <span className="text-gray-300 sm:min-w-20">Score:</span>
                    <span className="sm:ml-2 text-green-400 font-semibold">
                      {sessionDetails[selectedSession.id].score}/100
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Session Images */}
            <div className="flex-1">
              <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-gray-800">Session Images</h4>
              {sessionDetails[selectedSession.id]?.images.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {sessionDetails[selectedSession.id].images.map((image, index) => (
                    <div
                      key={index}
                      className="bg-gray-200 h-28 sm:h-32 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-400">
                      <span className="text-gray-500 text-xs sm:text-sm text-center px-2">{image}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-100 h-28 sm:h-32 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <span className="text-gray-500 text-sm">No images available</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Another Session" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Name</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="Enter session name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Date</label>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <SelectInput
              register={register}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              label={"Status"}
              name={"Status"}
              options={[
                { name: "scheduled", label: "Scheduled" },
                { name: "inProgress", label: "In Progress" },
                { name: "completed", label: "Completed" },
                { name: "predicted", label: "Predicted" },
              ]}
            />
          </div>
          <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors order-2 sm:order-1">
              Cancel
            </button>
            <Button
              varient="primary"
              onClick={() => {
                // Handle session creation here
                setShowModal(false);
              }}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors order-1 sm:order-2">
              Create Session
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
