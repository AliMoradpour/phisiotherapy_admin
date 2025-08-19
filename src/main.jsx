import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import NotFound from "./pages/NotFound.jsx";
import Layout from "./Layout.jsx";
import Overview from "./pages/overview/Overview.jsx";
import Doctors from "./pages/doctors/Doctors.jsx"
import DoctorProfile from "./pages/doctors/[doctorProfile]/DoctorProfile"
import Devices from "./pages/Devices/Devices.jsx"
import Subscription from "./pages/subscription/Subscription.jsx"
import AboutUs from "./pages/aboutus/AboutUs.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Overview /> },
      { path: "doctors", element: <Doctors /> },
      { path: "doctors/:doctorName", element: <DoctorProfile />},
      { path: "devices", element: <Devices /> },
      { path: "subscription", element: <Subscription /> },
      { path: "about-us", element: <AboutUs /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
