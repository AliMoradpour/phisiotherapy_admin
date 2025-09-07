import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const { username } = useSelector((state) => state.user);

  if (!username) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}
