import { useState } from 'react';

const SchedulingTable = () => {
  const [hoveredAppointment, setHoveredAppointment] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Time slots from 8:00 AM to 3:00 PM
  const timeSlots = [
    '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM'
  ];

  // Sample appointment data
  const appointments = [
    // Row 1
    {
      id: 1,
      row: 0,
      startTime: '9:00 AM',
      type: 'visit',
      patient: 'Sarah Johnson',
      profilePicture: 'https://images.unsplash.com/photo-1494790108755-2616b612b5c0?w=50&h=50&fit=crop&crop=face',
      reason: 'Annual checkup',
      status: 'Confirmed'
    },
    {
      id: 2,
      row: 0,
      startTime: '11:00 AM',
      type: 'cancelled',
      patient: 'Mike Wilson',
      profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
      reason: 'Consultation',
      status: 'Cancelled by patient'
    },
    {
      id: 3,
      row: 0,
      startTime: '2:00 PM',
      type: 'visit',
      patient: 'Emily Davis',
      profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
      reason: 'Follow-up',
      status: 'Confirmed'
    },
    // Row 2
    {
      id: 4,
      row: 1,
      startTime: '8:00 AM',
      type: 'radiology',
      patient: 'Robert Chen',
      profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face',
      reason: 'X-Ray chest',
      status: 'Scheduled'
    },
    {
      id: 5,
      row: 1,
      startTime: '11:00 AM',
      type: 'visit',
      patient: 'Lisa Anderson',
      profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50&h=50&fit=crop&crop=face',
      reason: 'Physical therapy',
      status: 'In progress'
    },
    {
      id: 6,
      row: 1,
      startTime: '1:00 PM',
      type: 'radiology',
      patient: 'James Miller',
      profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face',
      reason: 'MRI scan',
      status: 'Confirmed'
    },
    // Row 3
    {
      id: 7,
      row: 2,
      startTime: '10:00 AM',
      type: 'visit',
      patient: 'Anna Rodriguez',
      profilePicture: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=50&h=50&fit=crop&crop=face',
      reason: 'Routine examination',
      status: 'Confirmed'
    },
    {
      id: 8,
      row: 2,
      startTime: '11:00 AM',
      type: 'cancelled',
      patient: 'David Brown',
      profilePicture: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=50&h=50&fit=crop&crop=face',
      reason: 'Consultation',
      status: 'Cancelled - rescheduled'
    },
    {
      id: 9,
      row: 2,
      startTime: '3:00 PM',
      type: 'radiology',
      patient: 'Maria Garcia',
      profilePicture: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=50&h=50&fit=crop&crop=face',
      reason: 'Ultrasound',
      status: 'Confirmed'
    }
  ];

  const getAppointmentStyles = (type) => {
    switch (type) {
      case 'visit':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-500 text-white border-red-600';
      case 'radiology':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTimeSlotIndex = (time) => {
    return timeSlots.indexOf(time);
  };

  const handleMouseEnter = (appointment, event) => {
    setHoveredAppointment(appointment);
    setMousePosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMove = (event) => {
    if (hoveredAppointment) {
      setMousePosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseLeave = () => {
    setHoveredAppointment(null);
  };

  return (
    <div className="p-6 bg-white" onMouseMove={handleMouseMove}>
      <div className="relative">
        {/* Time header */}
        <div className="flex mb-4">
          <div className="flex-1 grid grid-cols-8 gap-0">
            {timeSlots.map((time, index) => (
              <div key={index} className="text-center text-sm font-medium text-gray-700 px-2 py-1">
                {time}
              </div>
            ))}
          </div>
        </div>

        {/* Appointment rows */}
        <div className="relative mt-8">
          {[0, 1, 2].map((rowIndex) => (
            <div key={rowIndex} className="relative mb-8">
              {/* Dotted line */}
              <div className="border-t border-dotted border-gray-300 relative" style={{ height: '40px' }}>
                {/* Time slot guides (invisible but helpful for positioning) */}
                <div className="absolute inset-0 grid grid-cols-8">
                  {timeSlots.map((_, index) => (
                    <div key={index} className="border-r border-transparent"></div>
                  ))}
                </div>

                {/* Appointments for this row */}
                {appointments
                  .filter(app => app.row === rowIndex)
                  .map((appointment) => {
                    const slotIndex = getTimeSlotIndex(appointment.startTime);
                    const leftPosition = (slotIndex / 8) * 100;
                    const width = (1 / 8) * 100;

                    return (
                      <div
                        key={appointment.id}
                        className={`absolute h-8 rounded-md border cursor-pointer ${getAppointmentStyles(appointment.type)}`}
                        style={{
                          left: `${leftPosition}%`,
                          width: `${width - 1}%`,
                          top: '-16px',
                        }}
                        onMouseEnter={(e) => handleMouseEnter(appointment, e)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <div className="flex items-center justify-center h-full px-2">
                          <span className="text-xs font-medium truncate">
                            {appointment.patient.split(' ')[0]}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip */}
      {hoveredAppointment && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-xs"
          style={{
            left: mousePosition.x + 10,
            top: mousePosition.y + 10,
          }}
        >
          <div className="flex items-center space-x-3 mb-2">
            <img
              src={hoveredAppointment.profilePicture}
              alt={hoveredAppointment.patient}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold text-gray-800">{hoveredAppointment.patient}</p>
              <p className="text-xs text-gray-600">{hoveredAppointment.startTime}</p>
            </div>
          </div>
          <div className="space-y-1 text-sm">
            <p><span className="font-medium">Type:</span> {hoveredAppointment.type === 'visit' ? 'Visit' : hoveredAppointment.type === 'cancelled' ? 'Cancelled' : 'Radiology'}</p>
            <p><span className="font-medium">Reason:</span> {hoveredAppointment.reason}</p>
            <p><span className="font-medium">Status:</span> {hoveredAppointment.status}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulingTable;