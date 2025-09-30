import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuthStatus } from '../redux/slices/authSlice';

export const useAuthInit = () => {
  const dispatch = useDispatch();
  const { isAuthChecked, profileCheckInProgress } = useSelector((state) => state.auth);
  const initRef = useRef(false);

  useEffect(() => {
    // Only initialize once globally
    if (!initRef.current && !isAuthChecked && !profileCheckInProgress) {
      dispatch(checkAuthStatus());
      initRef.current = true;
    }
  }, [dispatch, isAuthChecked, profileCheckInProgress]);

  return { isAuthChecked, profileCheckInProgress };
};