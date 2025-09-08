import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { checkAuthStatus, logout } from "./redux/slices/authSlice";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { username, isAuthChecked } = useSelector((state) => state.auth);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      if (!isAuthChecked && !checking) {
        setChecking(true);
        try {
          await dispatch(checkAuthStatus()).unwrap();
        } catch (err) {
          console.error("Auth check failed:", err);
          dispatch(logout());
        } finally {
          setChecking(false);
        }
      }
    };

    checkAuth();
  }, [dispatch, isAuthChecked, checking]);

  if (!isAuthChecked || checking) {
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
