import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

export default function Layout() {
  const { pathname } = useLocation();
  const isOverview = pathname === "/";

  return (
    <div className="grid grid-cols-6 min-h-screen">
      <Sidebar />
      <main className="col-span-5">
        {!isOverview && <Header />}
        <Outlet />
      </main>
    </div>
  );
}
