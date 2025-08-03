import { useNavigate } from "react-router-dom";

export default function useMoveBackBtn() {
  const navigate = useNavigate();
  return () => navigate(-1);
}
