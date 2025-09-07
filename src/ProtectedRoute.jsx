import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { checkAuthStatus } from "./redux/slices/authSlice";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { username, isAuthChecked } = useSelector((state) => state.auth);
  
  useEffect(() => {
    const checkAuth = async () => {
      if (!isAuthChecked) {
        try {
          const res = await dispatch(checkAuthStatus()).unwrap();
          console.log("Auth check result:", res);
        } catch (err) {
          console.error("Authentication check failed:", err);
        }
      }
    };

    checkAuth();
  }, [dispatch, isAuthChecked]);

  if (!isAuthChecked) {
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
