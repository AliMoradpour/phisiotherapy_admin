import { useEffect, useRef, useState } from "react";

const SubscriptionOverview = ({ progress, label }) => {
  const arcRef = useRef(null);
  const [pathLength, setPathLength] = useState(0);

  // Dynamic color by percentage
  let strokeColor = "#158E72";
  if (progress <= 30) strokeColor = "#FF0000";
  else if (progress <= 65) strokeColor = "#FFBD0B";

  // Measure actual arc path length on mount
  useEffect(() => {
    if (arcRef.current) {
      const length = arcRef.current.getTotalLength();
      setPathLength(length);
    }
  }, []);

  // Compute the dash offset
  const dashOffset = pathLength - (progress / 100) * pathLength;

  // Calculate the actual end position of the progress line
  const progressEndPosition = pathLength > 0 ? (progress / 100) * pathLength + 20 : 20;

  // Calculate arc coordinates
  const centerX = 144;
  const centerY = 150;
  const radius = 104;

  const startAngle = 210 * (Math.PI / 180);
  const startX = centerX + radius * Math.sin(startAngle);
  const startY = centerY - radius * Math.cos(startAngle);

  const endAngle = 150 * (Math.PI / 180);
  const endX = centerX + radius * Math.sin(endAngle);
  const endY = centerY - radius * Math.cos(endAngle);

  return (
    <div className="relative">
      <svg
        className="md:size-36 lg:size-50 xl:size-64"
        viewBox="0 0 288 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        {/* BACKGROUND ARC (light gradient) */}
        <path
          opacity="0.1"
          d={`M${startX} ${startY}A${radius} ${radius} 0 1 1 ${endX} ${endY}`}
          stroke="url(#a)"
          strokeWidth="30"
          strokeLinecap="round"
          className="animate-shimmer"
        />

        {/* DYNAMIC PROGRESS ARC */}
        <g filter="url(#b)">
          <path
            ref={arcRef}
            d={`M${startX} ${startY}A${radius} ${radius} 0 1 1 ${endX} ${endY}`}
            stroke={strokeColor}
            strokeWidth="28"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={dashOffset}
            className="transition-all duration-[800ms] ease-out"
          />
        </g>

        {/* DOT that follows the end of progress */}
        <g
          transform={`translate(${
            arcRef.current && pathLength > 0
              ? arcRef.current.getPointAtLength(progressEndPosition).x - 3.5
              : startX - 3.5
          }, ${
            arcRef.current && pathLength > 0
              ? arcRef.current.getPointAtLength(progressEndPosition).y - 3.5
              : startY - 3.5
          })`}
          className="transition-transform duration-[800ms] ease-out">
          <circle cx="3.5" cy="3.5" r="3.5" fill={strokeColor} className="transition-colors duration-100 ease-in-out" />
        </g>

        {/* DASHED INNER ARC */}
        <path
          d={`M${centerX + (radius - 25) * Math.sin(startAngle)} ${centerY - (radius - 25) * Math.cos(startAngle)}A${
            radius - 25
          } ${radius - 25} 0 1 1 ${centerX + (radius - 25) * Math.sin(endAngle)} ${
            centerY - (radius - 25) * Math.cos(endAngle)
          }`}
          stroke={strokeColor}
          strokeLinecap="round"
          strokeDasharray="0 1 14 0 1 14"
          className="transition-colors duration-100 ease-in-out animate-dash-move"
        />

        {/* TEXT LABEL */}
        <text
          x={centerX}
          y={centerY - 10}
          textAnchor="middle"
          fontSize="20"
          fontWeight="bold"
          fill={strokeColor}
          className="transition-colors duration-100 ease-in-out animate-fade-in">
          {label}
        </text>

        {/* TEXT PERCENT */}
        <text
          x={centerX}
          y={centerY + 20}
          textAnchor="middle"
          fontSize="28"
          fontWeight="bold"
          fill={strokeColor}
          className="transition-colors">
          {progress}%
        </text>

        {/* FILTERS + GRADIENTS */}
        <defs>
          <filter
            id="b"
            x="0"
            y="0"
            width="288"
            height="300"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB">
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix in="SourceAlpha" result="hardAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
            <feOffset dy="5" />
            <feGaussianBlur stdDeviation="7.5" />
            <feColorMatrix values="0 0 0 0 0.505882 0 0 0 0 0.831373 0 0 0 0 0.996078 0 0 0 0.2 0" />
            <feBlend in2="BackgroundImageFix" result="effect1_dropShadow_623_5326" />
            <feBlend in="SourceGraphic" in2="effect1_dropShadow_623_5326" result="shape" />
          </filter>

          <filter id="dotShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.3" />
          </filter>

          <linearGradient id="a" x1="234.277" y1="92.244" x2="53.257" y2="196.756" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7AD3FF" />
            <stop offset="1" stopColor="#4FBAF0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

export default SubscriptionOverview;
