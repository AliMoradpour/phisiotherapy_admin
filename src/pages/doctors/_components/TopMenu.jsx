import { useState } from "react";
import Button from "../../../UI/Button";
import Modal from "../../../UI/Modal";
import Select from "../../../UI/Select";

const selectOptions = [
  {
    value: 100,
    name: "Last 100 Patient",
  },
  {
    value: 80,
    name: "Last 80 Patient",
  },
  {
    value: 50,
    name: "Last 50 Patient",
  },
];

export default function TopMenu({ selectedDoc, deleteDocModal, setDeleteDocModal }) {
  const [lastDoctor, setLastDoctor] = useState([]);

  return (
    <div className="flex flex-col gap-8 xl:gap-0  xl:flex-row xl:items-center justify-between my-8">
      {/* title & delete btn */}
      <div className="flex gap-4">
        <h2 className="text-xl font-bold">Doctors List</h2>
        {selectedDoc && (
          <>
            <Modal open={deleteDocModal} onClose={() => setDeleteDocModal(false)}>
              delete Modal
            </Modal>
            <Button
              varient="outline"
              className="text-red-500 border-red-500 text-xs flex items-center gap-1"
              onClick={() => setDeleteDocModal(true)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-4">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                />
              </svg>
              Delete {selectedDoc} Doctor{selectedDoc >= 2 && "s"}
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <input
          type="text"
          placeholder="search for doctors"
          className="p-2 w-lg border border-gray-400 outline-none text-sm focus:border-gray-200  duration-150 rounded-lg"
        />
        <Select
          options={selectOptions}
          value={lastDoctor}
          setValue={setLastDoctor}
          className="text-xs border rounded-lg p-2.5"
        />
        <Button varient="outline" className="flex items-center gap-1 p-1">
          Filter
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="size-4">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}
