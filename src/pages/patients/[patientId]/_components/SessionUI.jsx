import { useState } from "react";
import Modal from "../../../../UI/Modal";
import { ChevronLeft, Plus, X } from "lucide-react";
import Button from "../../../../UI/Button";



export default function  SessionUI () {
  const [selectedSession, setSelectedSession] = useState(null);
  const [showPreviousSessions, setShowPreviousSessions] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Sample session data
  const currentSessions = [
    { id: 6, date: "Session 6", status: "24h Predicted", isActive: false },
    { id: 7, date: "Session 7", status: "48h Predicted", isActive: false },
    { id: 8, date: "Session 8", status: "48h Predicted", isActive: false },
    { id: 9, date: "Session 9", status: "18h Predicted", isActive: false },
  ];

  const previousSessions = [
    { id: 1, date: "Session 1", status: "Completed", isActive: false },
    { id: 2, date: "Session 2", status: "Completed", isActive: false },
    { id: 3, date: "Session 3", status: "Completed", isActive: false },
    { id: 4, date: "Session 4", status: "Completed", isActive: false },
    { id: 5, date: "Session 5", status: "Completed", isActive: false },
  ];

  const allSessions = showPreviousSessions ? [...previousSessions, ...currentSessions] : currentSessions;

  // Sample session details
  const sessionDetails = {
    1: { text: "Initial assessment completed", score: 85, images: ["session1-1.jpg", "session1-2.jpg"] },
    2: { text: "Progress evaluation - good improvement", score: 92, images: ["session2-1.jpg"] },
    3: {
      text: "Advanced techniques introduced",
      score: 88,
      images: ["session3-1.jpg", "session3-2.jpg", "session3-3.jpg"],
    },
    4: { text: "Consolidation session - excellent results", score: 95, images: ["session4-1.jpg"] },
    5: { text: "Final assessment and review", score: 91, images: ["session5-1.jpg", "session5-2.jpg"] },
    6: { text: "Upcoming session - preparation phase", score: null, images: [] },
    7: { text: "Scheduled follow-up session", score: null, images: [] },
    8: { text: "Advanced training session planned", score: null, images: [] },
    9: { text: "Final evaluation session", score: null, images: [] },
  };

  const handleSessionClick = (session) => {
    setSelectedSession(session);
  };

  const togglePreviousSessions = () => {
    setShowPreviousSessions(!showPreviousSessions);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Sessions Navigation */}
      <div className="flex items-center justify-between mb-8">
        {/* Previous Sessions Toggle */}
        <button
          onClick={togglePreviousSessions}
          className="flex items-center text-teal-600 hover:text-teal-700 font-medium">
          <ChevronLeft size={20} className="mr-1" />
          +5 Sessions before
        </button>

        {/* Sessions List */}
        <div className="flex items-center space-x-4 relative">
          {/* Background indicators */}
          <div className="absolute top-4 left-0 right-0 flex justify-between items-center px-12">
            {allSessions.map((_, index) => (
              <div key={index} className="flex items-center">
                <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                {index < allSessions.length - 1 && <div className="w-16 h-px bg-gray-300 ml-2"></div>}
              </div>
            ))}
          </div>

          {allSessions.map((session, index) => (
            <div key={session.id} className="text-center relative z-10">
              <button
                onClick={() => handleSessionClick(session)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  selectedSession?.id === session.id
                    ? "bg-teal-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}>
                {session.date}
              </button>
              <div className="text-xs text-gray-500 mt-1">{session.status}</div>
            </div>
          ))}
        </div>

        {/* Add Session Button */}
        <Button
          varient="primary"
          className="flex flex-col justify-center items-center"
          onClick={() => setShowModal(true)}
          >
          <Plus size={16} className="mr-2" />
          <p className="text-xs">Add Session</p>
        </Button>
      </div>

      {/* Session Details */}
      {selectedSession && (
        <div className="mt-8">
          <div className="flex gap-6">
            {/* Session Info Box */}
            <div className="bg-black text-white p-6 rounded-lg flex-1 max-w-md">
              <h3 className="text-xl font-bold mb-4">{selectedSession.date}</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-gray-300">Status:</span>
                  <span className="ml-2">{selectedSession.status}</span>
                </div>
                <div>
                  <span className="text-gray-300">Details:</span>
                  <span className="ml-2">{sessionDetails[selectedSession.id]?.text}</span>
                </div>
                {sessionDetails[selectedSession.id]?.score && (
                  <div>
                    <span className="text-gray-300">Score:</span>
                    <span className="ml-2 text-green-400 font-semibold">
                      {sessionDetails[selectedSession.id].score}/100
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Session Images */}
            <div className="flex-1">
              <h4 className="text-lg font-semibold mb-4 text-gray-800">Session Images</h4>
              {sessionDetails[selectedSession.id]?.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {sessionDetails[selectedSession.id].images.map((image, index) => (
                    <div
                      key={index}
                      className="bg-gray-200 h-32 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-400">
                      <span className="text-gray-500 text-sm">{image}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <span className="text-gray-500">No images available</span>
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
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option>Scheduled</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Predicted</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
              Cancel
            </button>
            <button
              onClick={() => {
                // Handle session creation here
                setShowModal(false);
              }}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors">
              Create Session
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};