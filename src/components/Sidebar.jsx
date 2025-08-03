import { NavLink } from "react-router-dom";
import { sidebarTabs } from "../constant/index";

export default function Sidebar() {
  const navigationTab = sidebarTabs[0]; //main navigation
  const middleTab = sidebarTabs[1]; //about us
  const logoutTab = sidebarTabs[2]; //logout

  return (
    <aside className="col-span-1 bg-black text-white py-8">
      {/* logo */}
      <div className="w-full mb-10">
        <img src="/assets/logo.png" alt="logo" className="w-18 h-18 mx-auto" />
      </div>

      <ul>
        {/* main navigation tab  */}
        <div className="mb-40">
          {navigationTab.map((tab) => (
            <li key={tab.id}>
              <NavLink
                to={tab.url}
                className={({ isActive }) =>
                  `flex items-center gap-4 py-4 ${isActive ? "opacity-100" : "ml-7 opacity-50"}`
                }>
                {({ isActive }) => (
                  <>
                    <div>
                      {isActive && (
                        <svg width="27" height="36" viewBox="0 0 27 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                            fill="white"
                          />
                          <circle cx="24.0284" cy="18.0654" r="2.97165" fill="white" />
                        </svg>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-white">{tab.icon}</span>
                      <p>{tab.name}</p>
                    </div>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </div>
        {/* Middle tab => about us */}
        <div className="mb-64">
          {middleTab.map((tab) => (
            <li key={tab.id} className="py-3">
              <NavLink
                to={tab.url}
                className={({ isActive }) =>
                  `flex items-center gap-4 ${isActive ? "opacity-100" : "ml-11 opacity-50"}`
                }>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <svg width="27" height="36" viewBox="0 0 27 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M6 18.0654C6 19.0618 5.72955 20.0002 5.2522 20.8226C3.68839 23.5167 0.999999 26.0375 0.999999 29.1525C0.999999 32.7838 -1.94373 35.7275 -5.57501 35.7275L-6 35.7275C-9.866 35.7275 -13 32.5935 -13 28.7275L-13 7.4043C-13 3.5383 -9.86599 0.404296 -6 0.404296L-5.57442 0.404296C-1.94347 0.404297 1 3.34776 1 6.97871C1 10.0936 3.68811 12.6142 5.25195 15.308C5.72941 16.1304 5.99995 17.0689 6 18.0654Z"
                          fill="white"
                        />
                        <circle cx="24.0284" cy="18.0654" r="2.97165" fill="white" />
                      </svg>
                    )}
                    <div className="flex items-center gap-3">
                      <span className="text-white">{tab.icon}</span>
                      <p>{tab.name}</p>
                    </div>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </div>
        {/* logout  */}
        {logoutTab.map((tab) => (
          <li key={tab.id} className="ml-11 py-3 opacity-50">
            <button type="button" className="flex items-center gap-3 cursor-pointer">
              <span className="text-white">{tab.icon}</span>
              <p>{tab.name}</p>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
