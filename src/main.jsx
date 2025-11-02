import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import NotFound from "./pages/NotFound.jsx";
import Layout from "./Layout.jsx";
import Overview from "./pages/overview/Overview.jsx";
import Doctors from "./pages/doctors/Doctors.jsx";
import DoctorProfile from "./pages/doctors/[doctorProfile]/DoctorProfile";
import Devices from "./pages/devices/Devices.jsx";
import Subscription from "./pages/subscription/Subscription.jsx";
import AboutUs from "./pages/aboutus/AboutUs.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import { Provider } from "react-redux";
import store from "./redux/store.js";
import Auth from "./pages/auth/Auth.jsx";
import Patients from "./pages/patients/Patients.jsx";
import { Bounce, ToastContainer } from "react-toastify";
import PatientProfile from "./pages/patients/[patientId]/PatientProfile.jsx";
import Account from "./pages/account/Account.jsx";
import PaymentResult from "./pages/subscription/_components/PaymentResult.jsx";
import Register from "./pages/auth/Register.jsx";
import Recovery from "./pages/auth/Recovery.jsx";
import ClinicPatients from "./pages/clinicPatients/ClinicPatients.jsx";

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
      { path: "doctors/:doctorId", element: <DoctorProfile /> },
      { path: "patients", element: <Patients /> },
      { path: "patients/:patientId", element: <PatientProfile /> },
      { path: "devices", element: <Devices /> },
      { path: "subscription", element: <Subscription /> },
      { path: "/payment/result", element: <PaymentResult /> },
      { path: "about-us", element: <AboutUs /> },
      { path: "account", element: <Account /> },
      {
        path: "/clinic/patients",
        element: <ClinicPatients />,
      },
    ],
  },
  { path: "/auth", element: <Auth /> },
  { path: "/auth/recovery", element: <Recovery /> },
  { path: "/auth/register", element: <Register /> },
  { path: "*", element: <NotFound /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ToastContainer
        position="top-center"
        autoClose={2000}
        newestOnTop={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>
);
