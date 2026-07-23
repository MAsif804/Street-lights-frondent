import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";


import { Toaster } from "@/components/ui/sonner";
import { NuqsAdapter } from "nuqs/adapters/react";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Header from "@/components/header";
import Login from "./pages/login";
import Inventory from "./pages/inventory";
import DeviceDetails from "./components/inventory/device-details";
import InstalledDeviceDetails from "./components/inventory/installed-device-details";
import AddLight from "./components/inventory/lights/add-light";
import AddNode from "./components/inventory/node/add-node";
import Dashboard from "./pages/dashboard";
import Scheduler from "./pages/scheduler";
import AddGateway from "./components/inventory/gateway/add-gateway";






function InvalidRoute() {
  return <Navigate to="/not-found" replace />;
}

// 1. Device Block Component
function DeviceGuard({ children }: { children: ReactNode }) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Gate purely on viewport width. (An earlier navigator.userAgent check also
    // matched the browser's device-emulation UA, which wrongly kept the block on
    // at wide widths like 1120px while inspecting.)
    const checkDevice = () => setIsMobile(window.innerWidth < 940);

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  if (isMobile) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen p-6 text-center font-sans bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
        <h1 className="text-2xl font-bold mb-2">Desktop Only</h1>
        <p className="text-slate-500 max-w-sm">
          This system dashboard is only optimized for laptops and desktop computers. Please switch devices to continue.
        </p>
      </div>
    );
  }

  return children;
}

function App() {
  return (
    <NuqsAdapter>
      {/* 2. Wrapped the inside content with DeviceGuard */}
      <DeviceGuard>
        <AuthProvider>
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              classNames: {
                toast: "toast",
                title: "title",
                description: "description",
                actionButton: "action-button",
                cancelButton: "cancel-button",
                closeButton: "close-button"
              }
            }}
          />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/not-found" element={<NotFound />} />
              {/* Authenticated routes - with sidebar */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <div className="flex flex-col h-screen overflow-hidden">
                      {/* header */}
                      <Header />
                      <main className="w-full flex-1 overflow-y-auto relative outline-none">
                        <Routes>

                          <Route path="/dashboard" element={<Dashboard />} />
                          <Route path="/schedule" element={<Scheduler />} />
                          <Route path="/inventory" element={<Inventory />} />
                          <Route path="/inventory/:id" element={<DeviceDetails />} />
                          <Route path="/inventory/device/:id" element={<InstalledDeviceDetails />} />
                          <Route path="/inventory/add-light" element={<AddLight />} />
                          <Route path="/inventory/add-node" element={<AddNode />} />
                          <Route path="/inventory/add-gateway" element={<AddGateway />} />
                          {/* Catch all route for invalid URLs */}
                          <Route path="*" element={<InvalidRoute />} />
                        </Routes>
                      </main>
                    </div>
                  </ProtectedRoute>
                }
              />

              {/* Redirect root to login */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </DeviceGuard>
    </NuqsAdapter >
  );
}

export default App;
