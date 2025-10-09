/**
 * Reusable Loading Spinner Component - For Data Loading
 *
 * @param {string} variant - Type of spinner: 'spinner' | 'dots' | 'pulse' | 'bars' | 'ring'
 * @param {string} size - Size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
 * @param {string} color - Color: 'primary' | 'secondary' | 'white' | 'gray'
 * @param {boolean} fullScreen - Show as full screen overlay
 * @param {string} text - Loading text to display
 * @param {string} className - Additional CSS classes
 */

export default function LoadingSpinner({
  variant = "spinner",
  size = "md",
  color = "primary",
  fullScreen = false,
  text = "",
  className = "",
}) {
  // Size configurations
  const sizeClasses = {
    xs: "w-4 h-4",
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const dotSizes = {
    xs: "w-1.5 h-1.5",
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4",
    xl: "w-5 h-5",
  };

  const textSizes = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl",
  };

  // Color configurations
  const colorClasses = {
    primary: "border-blue-600 text-blue-600",
    secondary: "border-gray-600 text-gray-600",
    white: "border-white text-white",
    gray: "border-gray-400 text-gray-400",
  };

  const dotColors = {
    primary: "bg-blue-600",
    secondary: "bg-gray-600",
    white: "bg-white",
    gray: "bg-gray-400",
  };

  // Spinner Variants
  const SpinnerVariant = () => (
    <div
      className={`${sizeClasses[size]} border-4 border-t-transparent ${colorClasses[color]} rounded-full animate-spin ${className}`}
    />
  );

  const DotsVariant = () => (
    <div className={`flex gap-2 ${className}`}>
      <div
        className={`${dotSizes[size]} ${dotColors[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "0s" }}
      />
      <div
        className={`${dotSizes[size]} ${dotColors[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "0.15s" }}
      />
      <div
        className={`${dotSizes[size]} ${dotColors[color]} rounded-full animate-bounce`}
        style={{ animationDelay: "0.3s" }}
      />
    </div>
  );

  const PulseVariant = () => (
    <div className={`${sizeClasses[size]} ${dotColors[color]} rounded-full animate-pulse ${className}`} />
  );

  const BarsVariant = () => (
    <div className={`flex gap-1 items-end ${className}`}>
      <div
        className={`w-1.5 ${sizeClasses[size].split(" ")[1]} ${dotColors[color]} animate-bars`}
        style={{ animationDelay: "0s" }}
      />
      <div
        className={`w-1.5 ${sizeClasses[size].split(" ")[1]} ${dotColors[color]} animate-bars`}
        style={{ animationDelay: "0.15s" }}
      />
      <div
        className={`w-1.5 ${sizeClasses[size].split(" ")[1]} ${dotColors[color]} animate-bars`}
        style={{ animationDelay: "0.3s" }}
      />
    </div>
  );

  const RingVariant = () => (
    <div className={`relative ${sizeClasses[size]} ${className}`}>
      <div className={`absolute inset-0 border-4 ${colorClasses[color]} opacity-20 rounded-full`} />
      <div
        className={`absolute inset-0 border-4 border-t-transparent ${colorClasses[color]} rounded-full animate-spin`}
      />
    </div>
  );

  // Render appropriate variant
  const renderSpinner = () => {
    switch (variant) {
      case "dots":
        return <DotsVariant />;
      case "pulse":
        return <PulseVariant />;
      case "bars":
        return <BarsVariant />;
      case "ring":
        return <RingVariant />;
      case "spinner":
      default:
        return <SpinnerVariant />;
    }
  };

  // Content wrapper
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      {renderSpinner()}
      {text && <p className={`${textSizes[size]} ${colorClasses[color].split(" ")[1]} font-medium`}>{text}</p>}
    </div>
  );

  // Full screen variant
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
        <div className="bg-white rounded-lg p-8 shadow-2xl">{content}</div>
      </div>
    );
  }

  // Inline variant
  return content;
}

// Optional: Export individual variants for direct use
export const Spinner = (props) => <LoadingSpinner {...props} variant="spinner" />;
export const DotsLoader = (props) => <LoadingSpinner {...props} variant="dots" />;
export const PulseLoader = (props) => <LoadingSpinner {...props} variant="pulse" />;
export const BarsLoader = (props) => <LoadingSpinner {...props} variant="bars" />;
export const RingLoader = (props) => <LoadingSpinner {...props} variant="ring" />;
