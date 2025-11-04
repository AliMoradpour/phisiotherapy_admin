import { Link, NavLink } from "react-router-dom";
import { sidebarTabs } from "../constant/index";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { fetchSubscription } from "../redux/slices/adminSlice";
import Modal from "../UI/Modal";
import { useState, useEffect } from "react";
import Button from "../UI/Button";

export default function Sidebar() {
  const [logoutModal, setLogoutModal] = useState(false);

  const navigationTab = sidebarTabs[0]; //main navigation
  const middleTab = sidebarTabs[1]; //about us
  const logoutTab = sidebarTabs[2]; //logout

  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  // ============ FETCH SUBSCRIPTION ON MOUNT ============
  const { subscription, subscriptionLoading } = useSelector(
    (state) => state.admin
  );

  useEffect(() => {
    // Fetch subscription data when sidebar mounts
    if (role !== "doctor") {
      dispatch(fetchSubscription());
    }
  }, [dispatch, role]);

  // ============ CHECK SUBSCRIPTION STATUS ============
  const subscriptionData = Array.isArray(subscription)
    ? subscription[0]
    : subscription;
  const isSubscriptionExpired = subscriptionData?.status === "expired";

  // Helper function to check if link should be disabled
  const isLinkDisabled = (tabUrl) => {
    // Only disable if subscription is expired AND it's not the subscription page
    return isSubscriptionExpired && tabUrl !== "/subscription";
  };

  return (
    <aside className="col-span-2 bg-black text-white py-8 h-screen w-full">
      {/* logo */}
      <Link to="/" className="w-full flex flex-col justify-center items-center">
        <img src="/assets/logo.png" alt="logo" className="w-14 lg:w-18" />
        <p className="font-bold text-xs text-primary">PartoTopRayan</p>
      </Link>

      {/* logout modal */}
      <Modal
        open={logoutModal}
        title="Are you sure?"
        size="sm"
        onClose={() => setLogoutModal(false)}
      >
        <div className="space-x-2">
          <Button
            type="button"
            varient="outline"
            onClick={() => setLogoutModal(false)}
          >
            cancel
          </Button>
          <Button
            type="button"
            varient="primary"
            className="bg-red-500"
            onClick={() => dispatch(logout())}
          >
            Logout
          </Button>
        </div>
      </Modal>

      <ul className="flex flex-col justify-around items-center h-full px-2">
        {/* main navigation tab  */}
        <div>
          {navigationTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => {
              const disabled = isLinkDisabled(tab.url);

              return (
                <li key={tab.id}>
                  {disabled ? (
                    // ============ DISABLED STATE ============
                    <div
                      className="flex items-center py-3 opacity-30 cursor-not-allowed relative"
                      title="Subscription expired - Please renew to access"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-white">{tab.icon}</span>
                        <p className="hidden lg:block">{tab.name}</p>
                      </div>
                      {/* Lock Icon - Absolute positioned, doesn't affect layout */}
                      <svg
                        className="w-3 h-3 absolute -right-1 top-3 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                  ) : (
                    // ============ ACTIVE STATE ============
                    <NavLink
                      to={tab.url}
                      className={({ isActive }) =>
                        `flex items-center py-3 ${
                          isActive ? "opacity-100" : "opacity-50"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div
                            className={`${
                              isActive ? "visible" : "invisible"
                            } absolute left-0`}
                          >
                            <svg
                              width="27"
                              height="36"
                              viewBox="0 0 27 36"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                                fill="white"
                              />
                              <circle
                                cx="24.0284"
                                cy="18.0654"
                                r="2.97165"
                                fill="white"
                              />
                            </svg>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-white">{tab.icon}</span>
                            <p className="hidden lg:block">{tab.name}</p>
                          </div>
                        </>
                      )}
                    </NavLink>
                  )}
                </li>
              );
            })}
        </div>

        {/* Middle tab => about us / subscription */}
        <div>
          {middleTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => {
              const disabled = isLinkDisabled(tab.url);

              return (
                <li key={tab.id}>
                  {disabled ? (
                    // ============ DISABLED STATE ============
                    <div
                      className="flex items-center py-3 opacity-30 cursor-not-allowed relative"
                      title="Subscription expired - Please renew to access"
                    >
                      <div
                        className={`flex items-center gap-3 ${
                          role === "admin" && "-ml-5"
                        }`}
                      >
                        <span className="text-white">{tab.icon}</span>
                        <p className="hidden lg:block">{tab.name}</p>
                      </div>
                      {/* Lock Icon - Absolute positioned, doesn't affect layout */}
                      <svg
                        className="w-3 h-3 absolute -right-1 top-3 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                  ) : (
                    // ============ ACTIVE STATE (Including Subscription Link) ============
                    <NavLink
                      to={tab.url}
                      className={({ isActive }) =>
                        `flex items-center py-3 relative ${
                          isActive ? "opacity-100" : "opacity-50"
                        } ${
                          tab.url === "/subscription" && isSubscriptionExpired
                            ? "animate-pulse"
                            : ""
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div
                            className={`${
                              isActive ? "visible" : "invisible"
                            } absolute left-0`}
                          >
                            <svg
                              width="27"
                              height="36"
                              viewBox="0 0 27 36"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                                fill="white"
                              />
                              <circle
                                cx="24.0284"
                                cy="18.0654"
                                r="2.97165"
                                fill="white"
                              />
                            </svg>
                          </div>
                          <div
                            className={`flex items-center gap-3 ${
                              role === "admin" && "-ml-5"
                            }`}
                          >
                            <span className="text-white">{tab.icon}</span>
                            <p className="hidden lg:block">{tab.name}</p>
                          </div>
                          {/* Warning Badge for Subscription - Absolute positioned */}
                          {tab.url === "/subscription" &&
                            isSubscriptionExpired && (
                              <span className="absolute -right-1 top-2 flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                              </span>
                            )}
                        </>
                      )}
                    </NavLink>
                  )}
                </li>
              );
            })}
        </div>

        {/* logout  */}
        <div>
          {logoutTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => (
              <li key={tab.id} className="py-3 opacity-50 hover:opacity-100">
                <button
                  type="button"
                  className={`flex items-center gap-3 cursor-pointer ${
                    role === "admin" && "-ml-6"
                  }`}
                  onClick={() => setLogoutModal(true)}
                >
                  <span className="text-white">{tab.icon}</span>
                  <p className="hidden lg:block">{tab.name}</p>
                </button>
              </li>
            ))}
        </div>
      </ul>
    </aside>
  );
}
