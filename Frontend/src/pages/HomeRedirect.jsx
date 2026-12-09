import { Navigate } from "react-router-dom";

function HomeRedirect() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (user?.role === "owner") {
    return <Navigate to="/owner-dashboard" replace />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/home" replace />;
}

export default HomeRedirect;
