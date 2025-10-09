import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctorProfile } from "../../redux/slices/doctorSlice";

import DashedHr from "../../UI/DashedHr";
import fixProfilePhoto from "../../utils/fixProfilePhoto";
import SkeletonLoader from "../../UI/SkeletonLoader";
import DeviceUsageStats from "./_components/DeviceUsageStats";
import Modal from "../../UI/Modal";
import Button from "../../UI/Button";

export default function Setting() {
  const dispatch = useDispatch();
  const { profile, isLoading } = useSelector((state) => state.doctor);
  const [showStatsModal, setShowStatsModal] = useState(false);

  useEffect(() => {
    dispatch(fetchDoctorProfile());
  }, [dispatch]);

  if (isLoading) return <div className="m-8"><SkeletonLoader variant="profile" count={1} /></div>;

  return (
    <section className="mx-8">
      <div className="flex items-center gap-8">
        {/* profile image */}
        <div className="w-56 h-56 border rounded-2xl overflow-hidden">
          <img src={fixProfilePhoto(profile.profile_photo)} alt="Doctor Profile" className="object-cover" />
        </div>
        {/* profile details */}
        <div className="space-y-2">
          <div className="flex items-end gap-2 mb-4">
            <p className="text-3xl font-black">Dear,</p>
            <h2 className="text-xl">
              {profile.first_name} {profile.last_name}
            </h2>
          </div>
          <div className="flex gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 bg-black p-1 rounded-full fill-white">
              <path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.233.96 10.088 10.088 0 0 0 5.06-1.01.75.75 0 0 0 .42-.643 4.875 4.875 0 0 0-6.957-4.611 8.586 8.586 0 0 1 1.71 5.157v.003Z" />
            </svg>
            <p>Username: {profile.username}</p>
          </div>
          <div className="flex gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 bg-black p-1 rounded-full fill-white">
              <path
                fillRule="evenodd"
                d="M3 2.25a.75.75 0 0 0 0 1.5v16.5h-.75a.75.75 0 0 0 0 1.5H15v-18a.75.75 0 0 0 0-1.5H3ZM6.75 19.5v-2.25a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75ZM6 6.75A.75.75 0 0 1 6.75 6h.75a.75.75 0 0 1 0 1.5h-.75A.75.75 0 0 1 6 6.75ZM6.75 9a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75ZM6 12.75a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75ZM10.5 6a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75Zm-.75 3.75A.75.75 0 0 1 10.5 9h.75a.75.75 0 0 1 0 1.5h-.75a.75.75 0 0 1-.75-.75ZM10.5 12a.75.75 0 0 0 0 1.5h.75a.75.75 0 0 0 0-1.5h-.75ZM16.5 6.75v15h5.25a.75.75 0 0 0 0-1.5H21v-12a.75.75 0 0 0 0-1.5h-4.5Zm1.5 4.5a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Zm.75 2.25a.75.75 0 0 0-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 0 0 .75-.75v-.008a.75.75 0 0 0-.75-.75h-.008ZM18 17.25a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75h-.008a.75.75 0 0 1-.75-.75v-.008Z"
                clipRule="evenodd"
              />
            </svg>
            <p>Office Phone: {profile.phone_number_office}</p>
          </div>
          <div className="flex gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 bg-black p-1 rounded-full fill-white">
              <path
                fillRule="evenodd"
                d="M11.097 1.515a.75.75 0 0 1 .589.882L10.666 7.5h4.47l1.079-5.397a.75.75 0 1 1 1.47.294L16.665 7.5h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.2 6h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103h-4.47l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103H3.75a.75.75 0 0 1 0-1.5h3.885l1.2-6H5.25a.75.75 0 0 1 0-1.5h3.885l1.08-5.397a.75.75 0 0 1 .882-.588ZM10.365 9l-1.2 6h4.47l1.2-6h-4.47Z"
                clipRule="evenodd"
              />
            </svg>
            <p>Specialization: {profile.specialization}</p>
          </div>
          <div className="flex gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 bg-black p-1 rounded-full fill-white">
              <path
                fillRule="evenodd"
                d="M11.097 1.515a.75.75 0 0 1 .589.882L10.666 7.5h4.47l1.079-5.397a.75.75 0 1 1 1.47.294L16.665 7.5h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.2 6h3.585a.75.75 0 0 1 0 1.5h-3.885l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103h-4.47l-1.08 5.397a.75.75 0 1 1-1.47-.294l1.02-5.103H3.75a.75.75 0 0 1 0-1.5h3.885l1.2-6H5.25a.75.75 0 0 1 0-1.5h3.885l1.08-5.397a.75.75 0 0 1 .882-.588ZM10.365 9l-1.2 6h4.47l1.2-6h-4.47Z"
                clipRule="evenodd"
              />
            </svg>
            <p>SSN: {profile.social_security_number}</p>
          </div>
        </div>
      </div>

      <DashedHr className="my-8" />

      {/* Device Usage Section - Clean Card with Button */}
      <div className="relative bg-gradient-to-br from-gray-900 to-black p-12 rounded-2xl">
        {/* Decorative Corners */}
        <div className="absolute w-4 h-4 bg-white inline-flex rounded-full top-3 left-3" />
        <div className="absolute w-4 h-4 bg-white inline-flex rounded-full top-3 right-3" />
        <div className="absolute w-4 h-4 bg-white inline-flex rounded-full bottom-3 left-3" />
        <div className="absolute w-4 h-4 bg-white inline-flex rounded-full bottom-3 right-3" />
        
        <div className="text-center">
          <svg className="mx-auto w-16 h-16 text-white/20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="text-2xl font-bold text-white mb-2">Device Usage Statistics</h3>
          <p className="text-white/60 mb-6">View your complete device usage analytics and insights</p>
          
          <Button varient="primary" onClick={() => setShowStatsModal(true)}>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              View Statistics
            </div>
          </Button>
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        title="Device Usage Statistics"
        size="xl"
      >
        <DeviceUsageStats />
      </Modal>
    </section>
  );
}