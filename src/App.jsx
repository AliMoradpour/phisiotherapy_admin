import { useLocation } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";

export default function App() {
  const route = useLocation();
  console.log(route.pathname);
  
  return (
    <main className="min-h-screen grid grid-cols-5">
        <Sidebar />
        <Header title={"Sample Header"} />
    </main>
  );
}
