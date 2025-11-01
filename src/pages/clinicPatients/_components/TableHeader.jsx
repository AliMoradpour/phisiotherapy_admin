export default function TableHeader() {
  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 py-2 px-2 border-b border-gray-200">
      <div className="col-span-4 text-xs font-semibold text-gray-600 uppercase">
        Patient
      </div>
      <div className="col-span-2 text-xs font-semibold text-gray-600 uppercase">
        Gender
      </div>
      <div className="col-span-3 text-xs font-semibold text-gray-600 uppercase">
        Doctor
      </div>
      <div className="col-span-3 text-xs font-semibold text-gray-600 uppercase text-center">
        Reports
      </div>
    </div>
  );
}