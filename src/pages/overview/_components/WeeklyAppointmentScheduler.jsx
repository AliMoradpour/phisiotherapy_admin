import { useState } from "react";
import { Trash2 } from "lucide-react";
import Button from "../../../UI/Button";

const WeeklyAppointmentScheduler = ({
  appointments = [],
  onAppointmentClick = () => {},
  onAppointmentDelete = () => {},
  onAppointmentMove = () => {},
  selectedWeek,
}) => {
  const currentWeek = selectedWeek ? new Date(selectedWeek) : new Date();

  const [hoveredAppointment, setHoveredAppointment] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [draggedAppointment, setDraggedAppointment] = useState(null);

  const statusColors = {
    scheduled: "bg-secondary/20 text-secondary",
    completed: "bg-primary/20 text-primary",
    cancelled: "bg-red-100 text-black",
  };

  // --- Calculate week start/end
  const getWeekDates = (date) => {
    const week = [];
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      week.push(d);
    }
    return week;
  };

  const weekDates = getWeekDates(currentWeek);
  const today = new Date();

  const formatDate = (date) => {
    if (!(date instanceof Date)) date = new Date(date);
    return date.toISOString().split("T")[0];
  };

  const getAppointmentsForDate = (date) => {
    const dateStr = formatDate(date);
    return appointments.filter((apt) => apt.dt === dateStr);
  };

  // --- Tooltip handlers
  const handleMouseEnter = (appointment, event) => {
    setHoveredAppointment(appointment);
    setMousePosition({ x: event.clientX, y: event.clientY });
  };
  const handleMouseMove = (event) => {
    if (hoveredAppointment) {
      setMousePosition({ x: event.clientX, y: event.clientY });
    }
  };
  const safePosition = {
    left: Math.min(mousePosition.x + 15, window.innerWidth - 250),
    top: Math.min(mousePosition.y + 15, window.innerHeight - 150),
  };

  // --- Drag & Drop
  const handleDragStart = (appointment) => setDraggedAppointment(appointment);
  const handleDrop = (date) => {
    if (draggedAppointment) {
      const newDate = formatDate(date);
      if (newDate !== draggedAppointment.dt) {
        onAppointmentMove(draggedAppointment.id, newDate);
      }
    }
    setDraggedAppointment(null);
  };

  return (
    <div className="mb-8" onMouseMove={handleMouseMove}>
      {/* Week Grid */}
      <div className="grid grid-cols-7 gap-0 divide-x divide-black/10">
        {weekDates.map((date, dayIndex) => {
          const dayAppointments = getAppointmentsForDate(date);
          const isToday = formatDate(date) === formatDate(today);

          return (
            <div
              key={dayIndex}
              className="min-h-[220px] lg:min-h-[250px] xl:min-h-[280px] 2xl:min-h-[300px] flex flex-col"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(date)}
            >
              {/* Day Header - Responsive padding and font sizes */}
              <div
                className={`p-2 lg:p-3 xl:p-4 text-center border-b border-gray-100 ${
                  isToday ? "bg-blue-50" : "bg-gray-50"
                }`}
              >
                <div className="text-[10px] lg:text-xs font-medium text-gray-600 uppercase">
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </div>
                <div
                  className={`text-base lg:text-lg xl:text-xl font-semibold mt-1 ${
                    isToday
                      ? "bg-primary text-white rounded-full w-7 h-7 lg:w-8 lg:h-8 xl:w-9 xl:h-9 flex items-center justify-center mx-auto"
                      : "text-black"
                  }`}
                >
                  {date.getDate()}
                </div>
              </div>

              {/* Appointments */}
              <div className="p-1.5 lg:p-2 xl:p-2.5 flex-1 space-y-1.5 lg:space-y-2">
                {dayAppointments.length === 0 ? (
                  <div className="text-center py-4 lg:py-6 xl:py-8 text-black/30 text-xs lg:text-sm italic">
                    No appointments
                  </div>
                ) : (
                  dayAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      draggable
                      onDragStart={() => handleDragStart(appointment)}
                      className={`p-2 lg:p-2.5 xl:p-3 rounded-md cursor-pointer transition group ${
                        statusColors[appointment.status] ||
                        statusColors.scheduled
                      }`}
                      onClick={() => onAppointmentClick(appointment)}
                      onMouseEnter={(e) => handleMouseEnter(appointment, e)}
                      onMouseLeave={() => setHoveredAppointment(null)}
                    >
                      <div className="relative">
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] lg:text-xs xl:text-sm font-medium text-black truncate">
                            {appointment.patient_name}{" "}
                            {appointment.patient_lastname}
                          </p>
                          <div>
                            <span className="inline-flex mt-1 lg:mt-2 px-1.5 lg:px-2 py-0.5 lg:py-1 rounded-full text-[9px] lg:text-xs font-extralight capitalize bg-white">
                              {appointment.status}
                            </span>
                            <div className="absolute -top-3 -right-3 lg:-top-4 lg:-right-4 xl:-top-5 xl:-right-5">
                              <Button
                                varient="primary"
                                className="hover:bg-red-600 !rounded-full !p-1 lg:!p-1.5 transition-opacity opacity-0 group-hover:opacity-100"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAppointmentDelete(appointment.id);
                                }}
                              >
                                <Trash2 className="size-3 lg:size-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tooltip*/}
      {hoveredAppointment && (
        <div
          className="fixed z-50 bg-white border border-black/20 rounded-lg p-3 lg:p-4 max-w-xs lg:max-w-sm pointer-events-none shadow-lg"
          style={safePosition}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-primary rounded-full flex items-center justify-center text-white text-sm lg:text-base font-semibold">
              {hoveredAppointment.patient_name[0]}
              {hoveredAppointment.patient_lastname[0]}
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm lg:text-base">
                {hoveredAppointment.patient_name}{" "}
                {hoveredAppointment.patient_lastname}
              </p>
              <p className="text-xs lg:text-sm text-gray-600">
                ID: {hoveredAppointment.patient_id}
              </p>
            </div>
          </div>
          <div className="space-y-1 text-sm lg:text-base">
            <p>
              <span className="font-medium">Status:</span>{" "}
              <span className="capitalize">{hoveredAppointment.status}</span>
            </p>
            <p>
              <span className="font-medium">Description:</span>
            </p>
            <p className="text-gray-700 text-xs lg:text-sm">
              {hoveredAppointment.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyAppointmentScheduler;
