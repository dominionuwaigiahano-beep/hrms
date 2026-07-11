import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import PropertyDetails from "./pages/PropertyDetails";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddEditProperty from "./pages/AddEditProperty";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[var(--sand)]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/property/:id" element={<PropertyDetails />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/new"
              element={
                <ProtectedRoute>
                  <AddEditProperty />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/edit/:id"
              element={
                <ProtectedRoute>
                  <AddEditProperty />
                </ProtectedRoute>
              }
            />
          </Routes>
          <footer className="max-w-6xl mx-auto px-5 sm:px-8 py-10 mt-10 border-t border-[var(--forest)]/10">
            <p className="font-mono text-xs text-[var(--ink)]/40">
              HRMS — House Rental Management System · Case study: Benin City, Edo State
            </p>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
