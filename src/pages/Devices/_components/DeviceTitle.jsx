import { useDoctorPage } from "../../../hooks/useLocationPage";

export default function DeviceTitle() {
  const isDoctorPage = useDoctorPage();

  return (
    <div className="w-full grid grid-cols-12 items-center gap-4 my-2 opacity-60 px-4 rounded-lg text-black text-xs font-medium uppercase tracking-wide">
      {/* Delete Action space - 1 column */}
      <div className="col-span-1 text-center">
        <p>Action</p>
      </div>

      {/* Device Name & Icon - 4 columns */}
      <div className="col-span-4 flex items-center gap-3">
        <div className="w-8 h-8 flex-shrink-0"></div>
        <p>Device Name</p>
      </div>

      {/* Doctor Using - 2 columns (conditional) */}
      {!isDoctorPage ? (
        <div className="col-span-2 flex justify-center">
          <p>Doctors Using</p>
        </div>
      ) : (
        <div className="col-span-2"></div>
      )}

      {/* Serial Number - 2 columns */}
      <div className="col-span-2 text-center">
        <p>Serial Number</p>
      </div>

      {/* Usage - 2 columns (conditional) */}
      {!isDoctorPage ? (
        <div className="col-span-2 flex justify-center">
          <p>Usage %</p>
        </div>
      ) : (
        <div className="col-span-2"></div>
      )}

      {/* Toggle Action space - 1 column */}
      <div className="col-span-1 text-center">
        <p>Active</p>
      </div>
    </div>
  );
}