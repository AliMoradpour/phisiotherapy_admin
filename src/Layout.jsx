import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { Provider } from "react-redux";

export default function Layout() {
  const { pathname } = useLocation();
  const isOverview = pathname === "/";

  return (
      <div className="grid grid-cols-12 max-h-screen overflow-y-hidden">
        <Sidebar />
        <main className="col-span-10 max-h-screen">
          {!isOverview && <Header />}
          <Outlet />
        </main>
      </div>
  );
}
