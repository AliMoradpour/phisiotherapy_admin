import { useEffect, useRef, useState } from 'react';

const SubscriptionOverview = ({
  progress = 75,
  label = 'Hours Left'
}) => {
  const arcRef = useRef(null);
  const [pathLength, setPathLength] = useState(0);

  // Dynamic color by percentage
  let strokeColor = '#158E72'; // green
  if (progress <= 30) strokeColor = '#FF0000'; // red
  else if (progress <= 65) strokeColor = '#FFBD0B'; // yellow

  // Measure actual arc path length on mount
  useEffect(() => {
    if (arcRef.current) {
      const length = arcRef.current.getTotalLength();
      setPathLength(length);
    }
  }, []);

  // Compute the dash offset
  const dashOffset = pathLength - (progress / 100) * pathLength + 20;

  return (
    <svg width="288" height="289" viewBox="0 0 288 289" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* BACKGROUND ARC (light gradient) */}
      <path
        opacity="0.1"
        d="M195.162 237.819c20.292-11.716 35.918-34.454 44.628-56.206A104.514 104.514 0 0 0 74.341 63.767 104.51 104.51 0 0 0 99.32 237.82"
        stroke="url(#a)"
        strokeWidth="30"
        strokeLinecap="round"
      />

      {/* DYNAMIC PROGRESS ARC */}
      <g filter="url(#b)">
        <path
          ref={arcRef}
          d="M102.339 241.495A104.512 104.512 0 0 1 144 42.048"
          stroke={strokeColor}
          strokeWidth="28"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />
      </g>

      {/* DOT that follows the end of progress */}
      <g transform={`translate(${arcRef.current ? arcRef.current.getPointAtLength((progress / 100) * pathLength).x - 3.30749 : 102.339 - 3.30749}, ${arcRef.current ? arcRef.current.getPointAtLength((progress / 100) * pathLength).y - 3.21959 : 241.495 - 3.21959})`}>
        <svg width="7" height="7" viewBox="0 0 7 7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g filter="url(#filter0_d_485_3478)">
            <circle cx="3.30749" cy="3.21959" r="2.21959" fill={strokeColor} />
          </g>
          <defs>
            <filter id="filter0_d_485_3478" x="0.0878906" y="0" width="6.43921" height="6.43945" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix"/>
              <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
              <feOffset/>
              <feGaussianBlur stdDeviation="0.5"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0"/>
              <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_485_3478"/>
              <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_485_3478" result="shape"/>
            </filter>
          </defs>
        </svg>
      </g>

      {/* DASHED INNER ARC */}
      <path
        d="M207.173 199.215a81.606 81.606 0 1 0-73.058 29.603"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeDasharray="0 1 14 0 1 14"
      />

      {/* TEXT LABEL */}
      <text
        x="50%"
        y="45%"
        textAnchor="middle"
        fontSize="20"
        fontWeight="bold"
        fill={strokeColor}
      >
        {label}
      </text>

      {/* TEXT PERCENT */}
      <text
        x="50%"
        y="58%"
        textAnchor="middle"
        fontSize="28"
        fontWeight="bold"
        fill={strokeColor}
      >
        {progress}%
      </text>

      {/* FILTERS + GRADIENTS */}
      <defs>
        <filter id="b" x="11.274" y="17.048" width="159.556" height="259.451" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" result="hardAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"/>
          <feOffset dy="5"/>
          <feGaussianBlur stdDeviation="7.5"/>
          <feColorMatrix values="0 0 0 0 0.505882 0 0 0 0 0.831373 0 0 0 0 0.996078 0 0 0 0.2 0"/>
          <feBlend in2="BackgroundImageFix" result="effect1_dropShadow_623_5326"/>
          <feBlend in="SourceGraphic" in2="effect1_dropShadow_623_5326" result="shape"/>
        </filter>

        <linearGradient id="a" x1="234.277" y1="92.244" x2="53.257" y2="196.756" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7AD3FF"/>
          <stop offset="1" stopColor="#4FBAF0"/>
        </linearGradient>
      </defs>
    </svg>
  );
};

export default SubscriptionOverview;