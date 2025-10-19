export default function DeviceStatusBadge({
  isOnline,
  isRunning,
  isActive,
  remainingSeconds,
  compact = false,
}) {
  // Priority: offline > inactive > running > idle

  if (!isActive) {
    return (
      <div className="flex items-center gap-1.5">
        <span
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600 ${
            compact ? "" : "min-w-[80px]"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-gray-400"></span>
          Inactive
        </span>
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="flex items-center gap-1.5">
        <span
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-red-50 border border-red-200 text-red-700 ${
            compact ? "" : "min-w-[80px]"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          Offline
        </span>
      </div>
    );
  }

  if (isRunning) {
    return (
      <div className="flex items-center gap-1.5">
        <span
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-blue-50 border border-blue-200 text-blue-700 ${
            compact ? "" : "min-w-[80px]"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          In Use
        </span>
        {remainingSeconds > 0 && !compact && (
          <span className="px-2 py-1 rounded text-xs font-mono font-semibold bg-orange-50 border border-orange-200 text-orange-700">
            {formatTime(remainingSeconds)}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-50 border border-green-200 text-green-700 ${
          compact ? "" : "min-w-[80px]"
        }`}
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
        Available
      </span>
    </div>
  );
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
