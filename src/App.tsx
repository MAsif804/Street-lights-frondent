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

function App() {
  return (
    <NuqsAdapter>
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
                        <Route path="/inventory/:id" element={<DeviceDetails  />} />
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
    </NuqsAdapter>
  );
}

export default App;
