import { Link, NavLink } from "react-router-dom";
import { sidebarTabs } from "../constant/index";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import Modal from "../UI/Modal";
import { useState } from "react";
import Button from "../UI/Button";

export default function Sidebar() {
  const [logoutModal, setLogoutModal] = useState(false);

  const navigationTab = sidebarTabs[0]; //main navigation
  const middleTab = sidebarTabs[1]; //about us
  const logoutTab = sidebarTabs[2]; //logout

  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  return (
    <aside className="col-span-2 bg-black text-white py-8 h-screen w-full">
      {/* logo */}
      <Link to="/" className="w-full flex flex-col justify-center items-center">
        <img src="/assets/logo.png" alt="logo" className="w-14 lg:w-18" />
        <p className="font-bold text-xs text-[#4081BF]">PartoTopRayan</p>
      </Link>

      {/* logout modal */}
      <Modal open={logoutModal} title="Are you sure?" size="sm" onClose={() => setLogoutModal(false)}>
        <div className="space-x-2">
          <Button type="button" varient="outline" onClick={() => setLogoutModal(false)}>
            cancel
          </Button>
          <Button type="button" varient="primary" className="bg-red-500" onClick={() => dispatch(logout())}>
            Logout
          </Button>
        </div>
      </Modal>

      <ul className="flex flex-col justify-around items-center h-full px-2">
        {/* main navigation tab  */}
        <div>
          {navigationTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => (
              <li key={tab.id}>
                <NavLink
                  to={tab.url}
                  className={({ isActive }) => `flex items-center py-3 ${isActive ? "opacity-100" : "opacity-50"}`}>
                  {({ isActive }) => (
                    <>
                      <div className={`${isActive ? "visible" : "invisible"} absolute left-0`}>
                        <svg width="27" height="36" viewBox="0 0 27 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                            fill="white"
                          />
                          <circle cx="24.0284" cy="18.0654" r="2.97165" fill="white" />
                        </svg>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-white">{tab.icon}</span>
                        <p className="hidden lg:block">{tab.name}</p>
                      </div>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
        </div>
        {/* Middle tab => about us */}
        <div>
          {middleTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => (
              <li key={tab.id}>
                <NavLink
                  to={tab.url}
                  className={({ isActive }) => `flex items-center py-3 ${isActive ? "opacity-100" : "opacity-50"}`}>
                  {({ isActive }) => (
                    <>
                      <div className={`${isActive ? "visible" : "invisible"} absolute left-0`}>
                        <svg width="27" height="36" viewBox="0 0 27 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                            fill="white"
                          />
                          <circle cx="24.0284" cy="18.0654" r="2.97165" fill="white" />
                        </svg>
                      </div>
                      <div className={`flex items-center gap-3 ${role === "admin" && "-ml-5"}`}>
                        <span className="text-white">{tab.icon}</span>
                        <p className="hidden lg:block">{tab.name}</p>
                      </div>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
        </div>
        {/* logout  */}
        <div>
          {logoutTab
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => (
              <li key={tab.id} className="py-3 opacity-50 hover:opacity-100">
                <button
                  type="button"
                  className={`flex items-center gap-3 cursor-pointer ${role === "admin" && "-ml-6"}`}
                  onClick={() => setLogoutModal(true)}>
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
