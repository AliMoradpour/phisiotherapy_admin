import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import NotFound from "./pages/NotFound.jsx";
import Layout from "./Layout.jsx";
import Overview from "./pages/overview/Overview.jsx";
import Doctors from "./pages/doctors/Doctors.jsx";
import DoctorProfile from "./pages/doctors/[doctorProfile]/DoctorProfile";
import Devices from "./pages/Devices/Devices.jsx";
import Subscription from "./pages/subscription/Subscription.jsx";
import AboutUs from "./pages/aboutus/AboutUs.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { Provider } from "react-redux";
import { setupInterceptors } from "./services/httpService.js";
import store from "./redux/store.js";
import Auth from "./pages/auth/Auth.jsx";
import Patients from "./pages/patients/Patients.jsx";

setupInterceptors(store);

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Overview /> },
      { path: "doctors", element: <Doctors /> },
      { path: "patients", element: <Patients /> },
      { path: "doctors/:doctorName", element: <DoctorProfile /> },
      { path: "devices", element: <Devices /> },
      { path: "subscription", element: <Subscription /> },
      { path: "about-us", element: <AboutUs /> },
    ],
  },
  { path: "/auth", element: <Auth /> },
  { path: "*", element: <NotFound /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>
);
