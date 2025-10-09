/**
 * Reusable Skeleton Loader Component - For Page/Content Loading
 * 
 * @param {string} variant - Type: 'text' | 'circle' | 'rectangle' | 'card' | 'table' | 'list' | 'profile' | 'form'
 * @param {number} count - Number of skeleton items to show
 * @param {string} className - Additional CSS classes
 * @param {object} props - Additional props
 */

export default function SkeletonLoader({ 
  variant = "text", 
  count = 1, 
  className = "",
  ...props 
}) {
  const items = Array.from({ length: count }, (_, i) => i);

  // Base skeleton animation class
  const baseClass = "animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]";

  // Text Skeleton
  const TextSkeleton = () => (
    <div className={`space-y-2 ${className}`}>
      {items.map((i) => (
        <div key={i} className={`h-4 ${baseClass} rounded`} {...props} />
      ))}
    </div>
  );

  // Circle Skeleton (for avatars)
  const CircleSkeleton = () => (
    <div className="flex gap-4">
      {items.map((i) => (
        <div key={i} className={`w-12 h-12 ${baseClass} rounded-full ${className}`} {...props} />
      ))}
    </div>
  );

  // Rectangle Skeleton (for images)
  const RectangleSkeleton = () => (
    <div className="space-y-4">
      {items.map((i) => (
        <div key={i} className={`w-full h-48 ${baseClass} rounded-lg ${className}`} {...props} />
      ))}
    </div>
  );

  // Card Skeleton
  const CardSkeleton = () => (
    <div className="space-y-4">
      {items.map((i) => (
        <div key={i} className={`border border-gray-200 rounded-lg p-4 ${className}`} {...props}>
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-12 h-12 ${baseClass} rounded-full`} />
            <div className="flex-1 space-y-2">
              <div className={`h-4 ${baseClass} rounded w-3/4`} />
              <div className={`h-3 ${baseClass} rounded w-1/2`} />
            </div>
          </div>
          <div className="space-y-2">
            <div className={`h-3 ${baseClass} rounded w-full`} />
            <div className={`h-3 ${baseClass} rounded w-5/6`} />
            <div className={`h-3 ${baseClass} rounded w-4/6`} />
          </div>
        </div>
      ))}
    </div>
  );

  // Table Skeleton
  const TableSkeleton = () => (
    <div className={`space-y-3 ${className}`} {...props}>
      {/* Table Header */}
      <div className="grid grid-cols-4 gap-4 border-b border-gray-200 pb-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-4 ${baseClass} rounded`} />
        ))}
      </div>
      {/* Table Rows */}
      {items.map((i) => (
        <div key={i} className="grid grid-cols-4 gap-4 py-3">
          {[1, 2, 3, 4].map((j) => (
            <div key={j} className={`h-4 ${baseClass} rounded`} />
          ))}
        </div>
      ))}
    </div>
  );

  // List Skeleton
  const ListSkeleton = () => (
    <div className={`space-y-3 ${className}`} {...props}>
      {items.map((i) => (
        <div key={i} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
          <div className={`w-10 h-10 ${baseClass} rounded-full flex-shrink-0`} />
          <div className="flex-1 space-y-2">
            <div className={`h-4 ${baseClass} rounded w-3/4`} />
            <div className={`h-3 ${baseClass} rounded w-1/2`} />
          </div>
          <div className={`w-20 h-8 ${baseClass} rounded`} />
        </div>
      ))}
    </div>
  );

  // Profile Skeleton
  const ProfileSkeleton = () => (
    <div className={`${className}`} {...props}>
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
        <div className={`w-32 h-32 ${baseClass} rounded-full flex-shrink-0`} />
        <div className="flex-1 space-y-3 w-full">
          <div className={`h-8 ${baseClass} rounded w-3/4`} />
          <div className={`h-4 ${baseClass} rounded w-1/2`} />
          <div className={`h-4 ${baseClass} rounded w-2/3`} />
        </div>
      </div>
      <div className="space-y-2">
        <div className={`h-4 ${baseClass} rounded w-full`} />
        <div className={`h-4 ${baseClass} rounded w-5/6`} />
        <div className={`h-4 ${baseClass} rounded w-4/6`} />
      </div>
    </div>
  );

  // Form Skeleton
  const FormSkeleton = () => (
    <div className={`space-y-4 ${className}`} {...props}>
      {items.map((i) => (
        <div key={i} className="space-y-2">
          <div className={`h-4 ${baseClass} rounded w-1/4`} />
          <div className={`h-10 ${baseClass} rounded w-full`} />
        </div>
      ))}
      <div className={`h-10 ${baseClass} rounded w-32 mt-6`} />
    </div>
  );

  // Render based on variant
  switch (variant) {
    case "circle":
      return <CircleSkeleton />;
    case "rectangle":
      return <RectangleSkeleton />;
    case "card":
      return <CardSkeleton />;
    case "table":
      return <TableSkeleton />;
    case "list":
      return <ListSkeleton />;
    case "profile":
      return <ProfileSkeleton />;
    case "form":
      return <FormSkeleton />;
    case "text":
    default:
      return <TextSkeleton />;
  }
}

// Export individual skeleton variants
export const TextSkeleton = (props) => <SkeletonLoader {...props} variant="text" />;
export const CircleSkeleton = (props) => <SkeletonLoader {...props} variant="circle" />;
export const RectangleSkeleton = (props) => <SkeletonLoader {...props} variant="rectangle" />;
export const CardSkeleton = (props) => <SkeletonLoader {...props} variant="card" />;
export const TableSkeleton = (props) => <SkeletonLoader {...props} variant="table" />;
export const ListSkeleton = (props) => <SkeletonLoader {...props} variant="list" />;
export const ProfileSkeleton = (props) => <SkeletonLoader {...props} variant="profile" />;
export const FormSkeleton = (props) => <SkeletonLoader {...props} variant="form" />;