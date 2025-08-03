import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";

export default function Layout() {
  return (
    <div className="grid grid-cols-6 min-h-screen">
      <Sidebar />
      <main className="col-span-5">
        <Outlet />
      </main>
    </div>
  );
}
