import { useState } from 'react';
import { ChevronLeft, Plus, X } from 'lucide-react';

const SessionUI = () => {
  const [selectedSession, setSelectedSession] = useState(null);
  const [showPreviousSessions, setShowPreviousSessions] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Sample session data
  const currentSessions = [
    { id: 6, date: 'Session 6', status: '24h Predicted', isActive: false },
    { id: 7, date: 'Session 7', status: '48h Predicted', isActive: false },
    { id: 8, date: 'Session 8', status: '48h Predicted', isActive: false },
    { id: 9, date: 'Session 9', status: '18h Predicted', isActive: false },
  ];

  const previousSessions = [
    { id: 1, date: 'Session 1', status: 'Completed', isActive: false },
    { id: 2, date: 'Session 2', status: 'Completed', isActive: false },
    { id: 3, date: 'Session 3', status: 'Completed', isActive: false },
    { id: 4, date: 'Session 4', status: 'Completed', isActive: false },
    { id: 5, date: 'Session 5', status: 'Completed', isActive: false },
  ];

  const allSessions = showPreviousSessions 
    ? [...previousSessions, ...currentSessions] 
    : currentSessions;

  // Sample session details
  const sessionDetails = {
    1: { text: "Initial assessment completed", score: 85, images: ["session1-1.jpg", "session1-2.jpg"] },
    2: { text: "Progress evaluation - good improvement", score: 92, images: ["session2-1.jpg"] },
    3: { text: "Advanced techniques introduced", score: 88, images: ["session3-1.jpg", "session3-2.jpg", "session3-3.jpg"] },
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
          className="flex items-center text-teal-600 hover:text-teal-700 font-medium"
        >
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
                {index < allSessions.length - 1 && (
                  <div className="w-16 h-px bg-gray-300 ml-2"></div>
                )}
              </div>
            ))}
          </div>
          
          {allSessions.map((session, index) => (
            <div key={session.id} className="text-center relative z-10">
              <button
                onClick={() => handleSessionClick(session)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  selectedSession?.id === session.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {session.date}
              </button>
              <div className="text-xs text-gray-500 mt-1">
                {session.status}
              </div>
            </div>
          ))}
        </div>

        {/* Add Session Button */}
        <button
          onClick={() => setShowModal(true)}
          className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition-colors duration-200 flex items-center"
        >
          <Plus size={16} className="mr-2" />
          Add Session
        </button>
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
                      className="bg-gray-200 h-32 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-400"
                    >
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
      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Name
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="Enter session name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Date
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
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
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Handle session creation here
                setShowModal(false);
              }}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
            >
              Create Session
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};


// PatientProfile component
function PatientProfile() {
  // Since we don't have react-router-dom, we'll simulate the hook
  const patientId = "123"; // simulated patient ID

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

// Main component that combines both
const CombinedComponent = () => {
  return (
    <div>
      <SessionUI />
      <div className="mt-12">
        <PatientProfile />
      </div>
    </div>
  );
};

export default CombinedComponent;