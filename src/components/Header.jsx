import { useLocation } from "react-router-dom";
import MoveBack from "../UI/MoveBack";

const pageTitle = {
  "/doctors": "Doctors",
  "/devices": "Devices",
  "/subscription": "Subscription",
  "/about-us": "About Us",
};

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header className="col-span-3 m-8">
      <div>
          <h2 className="font-bold text-2xl">{pageTitle[pathname]}</h2>
        <MoveBack />
      </div>
    </header>
  );
}
