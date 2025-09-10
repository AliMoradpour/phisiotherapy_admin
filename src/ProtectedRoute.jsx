import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { checkAuthStatus } from "./redux/slices/authSlice";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { username, isAuthChecked, isLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthChecked) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isAuthChecked]);

  if (!isAuthChecked || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 text-gray-700">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!username) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}
