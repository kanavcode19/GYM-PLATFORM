
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Plans from "./pages/Plans.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Checkout from "./pages/Checkout.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
// function HomeRedirect() {
//   const user = JSON.parse(localStorage.getItem("user") || "null");

//   if (user?.role === "owner") {
//     return <Navigate to="/owner-dashboard" replace />;
//   }

//   if (user) {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return <Home />;
// }

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/plans" element={<Plans />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/owner-dashboard" element={<OwnerDashboard />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
    </Routes>
  );
}

export default App;
