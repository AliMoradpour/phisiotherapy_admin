import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import { useAuthInit } from "./hooks/useAuthinit";

export default function Layout() {
  const { pathname } = useLocation();
  const isOverview = pathname === "/";

  useAuthInit();

  return (
    <div className="grid grid-cols-12 overflow-clip">
      <Sidebar />
      <main className="col-span-10 max-h-screen overflow-auto">
        {!isOverview && <Header />}
        <Outlet />
      </main>
    </div>
  );
}
