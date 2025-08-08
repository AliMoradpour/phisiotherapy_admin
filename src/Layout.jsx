import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

export default function Layout() {
  const { pathname } = useLocation();
  const isOverview = pathname === "/";

  return (
    <div className="grid grid-cols-12 min-h-screen overflow-y-clip">
      <Sidebar />
      <main className="col-span-10 max-h-screen overflow-y-auto">
        {!isOverview && <Header />}
        <Outlet />
      </main>
    </div>
  );
}
