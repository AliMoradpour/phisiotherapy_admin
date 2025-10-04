import Button from "../../../UI/Button";

// ====================== ICONS ======================
export const TrashIcon = ({ className = "size-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
    />
  </svg>
);

export const FilterIcon = ({ className = "size-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className={className}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5"
    />
  </svg>
);

export const WarningIcon = ({ className = "w-16 h-16" }) => (
  <svg className={className} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M73.7451 18.305C68.1101 17.745 62.4751 17.325 56.8051 17.01V16.975L56.0351 12.425C55.5101 9.205 54.7401 4.375 46.5501 4.375H37.3801C29.2251 4.375 28.4551 8.995 27.8951 12.39L27.1601 16.87C23.9051 17.08 20.6501 17.29 17.3951 17.605L10.2551 18.305C8.78506 18.445 7.73506 19.74 7.87506 21.175C8.01506 22.61 9.27506 23.66 10.7451 23.52L17.8851 22.82C36.2251 21 54.7051 21.7 73.2551 23.555C73.3601 23.555 73.4301 23.555 73.5351 23.555C74.8651 23.555 76.0201 22.54 76.1601 21.175C76.2651 19.74 75.2151 18.445 73.7451 18.305Z"
      fill="#DC2626"
    />
    <path
      opacity="0.3991"
      d="M67.3051 28.49C66.4651 27.615 65.3101 27.125 64.1201 27.125H19.8801C18.6901 27.125 17.5001 27.615 16.6951 28.49C15.8901 29.365 15.4351 30.555 15.5051 31.78L17.6751 67.69C18.0601 73.01 18.5501 79.66 30.7651 79.66H53.2351C65.4501 79.66 65.9401 73.045 66.3251 67.69L68.4951 31.815C68.5651 30.555 68.1101 29.365 67.3051 28.49Z"
      fill="#DC2626"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M33.53 59.5C33.53 58.0503 34.7053 56.875 36.155 56.875H47.81C49.2598 56.875 50.435 58.0503 50.435 59.5C50.435 60.9497 49.2598 62.125 47.81 62.125H36.155C34.7053 62.125 33.53 60.9497 33.53 59.5Z"
      fill="#DC2626"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M30.625 45.5C30.625 44.0503 31.8003 42.875 33.25 42.875H50.75C52.1997 42.875 53.375 44.0503 53.375 45.5C53.375 46.9497 52.1997 48.125 50.75 48.125H33.25C31.8003 48.125 30.625 46.9497 30.625 45.5Z"
      fill="#DC2626"
    />
  </svg>
);

// ====================== SUB COMPONENTS ======================
export const DeleteButton = ({ selectedCount, onClick, entityType = "Doctor" }) => {
  console.log("🔴 DeleteButton rendered with:", { selectedCount, onClick: !!onClick, entityType });
  
  return (
    <Button
      varient="outline"
      className="text-red-600 border-red-600 hover:bg-red-50 text-xs flex items-center gap-2 transition-colors"
      onClick={() => {
        console.log("🔴 DeleteButton clicked!");
        onClick && onClick();
      }}>
      <TrashIcon />
      <span className="hidden sm:inline">
        Delete {selectedCount} {entityType}
        {selectedCount > 1 ? "s" : ""}
      </span>
      <span className="inline sm:hidden">Delete ({selectedCount})</span>
    </Button>
  );
};

export const SearchInput = ({ value, onChange, placeholder, className = "" }) => (
  <input
    type="text"
    placeholder={placeholder}
    className={`p-2 w-full md:w-64 lg:w-80 border border-gray-400 outline-none text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 duration-150 rounded-lg ${className}`}
    value={value || ""}
    onChange={(e) => onChange && onChange(e.target.value)}
  />
);

export const LimitSelector = ({ value, onChange, options }) => (
  <select
    value={value}
    onChange={(e) => onChange(Number(e.target.value))}
    className="text-xs border border-gray-400 rounded-lg p-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 cursor-pointer">
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

export const FilterButton = ({ onClick }) => (
  <Button varient="outline" className="flex items-center gap-2 p-2" onClick={onClick}>
    <span className="text-sm hidden md:inline">Filter</span>
    <FilterIcon />
  </Button>
);