import { useEffect, useState } from "react";

const CircularProgressSplit = ({
  value1 = 0,
  value2 = null,
  color1 = "#3b82f6",
  color2 = "#f87171",
  bgColor = "#e5e7eb",
  strokeWidth = 20,
}) => {
  const [animatedValue1, setAnimatedValue1] = useState(0);
  const [animatedValue2, setAnimatedValue2] = useState(0);

  const total = 100;
  const size = 100;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Clamp values & handle default
  const safeValue1 = Math.min(Math.max(value1, 0), 100);
  const safeValue2 = value2 !== null ? Math.min(Math.max(value2, 0), 100) : total - safeValue1;

  const dash1 = (safeValue1 / total) * circumference;
  const dash2 = (safeValue2 / total) * circumference;

  useEffect(() => {
    setTimeout(() => {
      setAnimatedValue1(dash1);
      setAnimatedValue2(dash2);
    }, 100);
  }, [dash1, dash2]);

  const center = size / 2;

  const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;

    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const getArcPath = (startAngle, endAngle, color) => {
    // Fix: If arc is 360 degrees (full circle), reduce to 359.99 to make SVG render it
    const adjustedEndAngle = endAngle - startAngle >= 360 ? startAngle + 359.99 : endAngle;

    const start = polarToCartesian(center, center, radius, adjustedEndAngle);
    const end = polarToCartesian(center, center, radius, startAngle);

    const largeArcFlag = adjustedEndAngle - startAngle <= 180 ? "0" : "1";

    return `M ${start.x} ${start.y}
            A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  };

  const arc1Start = 0;
  const arc1End = (safeValue1 / total) * 360;

  const arc2Start = arc1End;
  const arc2End = arc1End + (safeValue2 / total) * 360;

  // Midpoint angles for text placement
  const labelAngle1 = arc1Start + (arc1End - arc1Start) / 2;
  const labelAngle2 = arc2Start + (arc2End - arc2Start) / 2;

  const labelPos1 = polarToCartesian(center, center, radius - strokeWidth / 2, labelAngle1);
  const labelPos2 = polarToCartesian(center, center, radius - strokeWidth / 2, labelAngle2);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
        {/* Background ring */}
        <circle cx={center} cy={center} r={radius} fill="transparent" stroke={bgColor} strokeWidth={strokeWidth} />

        {/* Arc 1 - Only render if value > 0 */}
        {safeValue1 > 0 && (
          <path
            d={getArcPath(arc1Start, arc1End, color1)}
            fill="none"
            stroke={color1}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: circumference - animatedValue1,
              transition: "stroke-dashoffset 1s ease-out",
            }}
          />
        )}

        {/* Arc 2 - Only render if value > 0 */}
        {value2 !== null && safeValue2 > 0 && (
          <path
            d={getArcPath(arc2Start, arc2End, color2)}
            fill="none"
            stroke={color2}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: circumference - animatedValue2,
              transition: "stroke-dashoffset 1s ease-out",
            }}
          />
        )}

        {/* Label 1 - Only show if value > 0 */}
        {safeValue1 > 0 && (
          <text
            x={labelPos1.x + 9}
            y={labelPos1.y + 4}
            fill="#fff"
            fontSize="8"
            fontWeight="bold"
            dominantBaseline="middle"
            textAnchor="middle">
            {safeValue1}%
          </text>
        )}

        {/* Label 2 - Only show if value > 0 */}
        {value2 !== null && safeValue2 > 0 && (
          <text
            x={labelPos2.x - 9}
            y={labelPos2.y}
            fill="#fff"
            fontSize="8"
            fontWeight="bold"
            dominantBaseline="middle"
            textAnchor="middle">
            {safeValue2}%
          </text>
        )}
      </svg>
    </div>
  );
};

export default CircularProgressSplit;
