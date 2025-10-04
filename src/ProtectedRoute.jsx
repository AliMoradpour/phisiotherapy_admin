import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { checkAuthStatus } from "./redux/slices/authSlice";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { username, isAuthChecked, isLoading, profileCheckInProgress } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthChecked && !profileCheckInProgress) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch, isAuthChecked, profileCheckInProgress]);

  // Show loading while checking authentication
  if (!isAuthChecked || isLoading || profileCheckInProgress) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-300 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!username) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}