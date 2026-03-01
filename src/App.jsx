import { Routes, Route } from "react-router-dom";

// Resident
import Home from "./resident/Home";
import Register from "./resident/Register";
import Login from "./resident/Login";
import Dashboard from "./resident/Dashboard";
import MyProfile from "./resident/MyProfile";
import DigitalId from "./resident/DigitalId";
import ReliefStatus from "./resident/ReliefStatus";
import Announcements from "./resident/Announcements";

// Admin
import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminResidents from "./admin/AdminResidents";
import AdminDistribution from "./admin/AdminDistribution";
import AdminInventory from "./admin/AdminInventory";
import AdminReports from "./admin/AdminReports";
import AdminAnnouncements from "./admin/AdminAnnouncements";

// ✅ Guard
import AdminGuard from "./admin/AdminGuard";

export default function App() {
  return (
    <Routes>
      {/* RESIDENT ROUTES */}
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      <Route path="/dashboard" element={<Dashboard />}>
        <Route path="profile" element={<MyProfile />} />
        <Route path="digital-id" element={<DigitalId />} />
        <Route path="relief-status" element={<ReliefStatus />} />
        <Route path="announcements" element={<Announcements />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* ✅ Protected admin area */}
      <Route element={<AdminGuard />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="residents" element={<AdminResidents />} />
          <Route path="distribution" element={<AdminDistribution />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
        </Route>
      </Route>
    </Routes>
  );
}