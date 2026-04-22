import type { ReactNode } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Box } from "@mantine/core";
import { isAuthenticated } from "./utils/auth";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import MarkaPage from "./pages/MarkaPage";
import MarkaDashboardPage from "./pages/MarkaDashboardPage";
import MarkaDetayPage from "./pages/MarkaDetayPage";
import OnaylananlarPage from "./pages/OnaylananlarPage";
import BiskOnayPage from "./pages/BiskOnayPage";
import CustomersPage from "./pages/CustomersPage";
import SozlesmelerPage from "./pages/SozlesmelerPage";
import Header from "./components/Header";
import Footer from "./components/Footer";
import LeftSidebar, { LEFT_SIDEBAR_WIDTH } from "./components/LeftSidebar";
import { BulletinProvider } from "./context/BulletinContext";
import ExpertQueue from "./pages/ExpertQueue";
import ExpertQueue2 from "./pages/ExpertQueue2";
import ExpertQueue3 from "./pages/ExpertQueue3";
import BenzerlikArastirmasiPage from "./pages/BenzerlikArastirmasiPage";

/** Giriş gerektiren rotalar — oturum yoksa /giris'e yönlendir */
function ProtectedRoute({ children }: { children: ReactNode }) {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/giris" replace />;
}

/** Misafir rotalar — oturum varsa /anasayfa'ya yönlendir */
function GuestRoute({ children }: { children: ReactNode }) {
  return isAuthenticated() ? (
    <Navigate to="/anasayfa" replace />
  ) : (
    <>{children}</>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const showSidebar = isAuthenticated() && pathname !== "/giris";

  return (
    <BulletinProvider>
      <>
        <Header />

        {showSidebar && <LeftSidebar />}

        <Box sx={{ paddingLeft: showSidebar ? LEFT_SIDEBAR_WIDTH : 0 }}>
          <Routes>
            <Route
              path="/giris"
              element={
                <GuestRoute>
                  <LoginPage />
                </GuestRoute>
              }
            />
            <Route
              path="/anasayfa"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/izleme"
              element={
                <ProtectedRoute>
                  <MarkaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/dashboard"
              element={
                <ProtectedRoute>
                  <MarkaDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/:id"
              element={
                <ProtectedRoute>
                  <MarkaDetayPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/uzman-inceleme"
              element={
                <ProtectedRoute>
                  <ExpertQueue />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/uzman-inceleme2"
              element={
                <ProtectedRoute>
                  <ExpertQueue2 />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/uzman-inceleme3"
              element={
                <ProtectedRoute>
                  <ExpertQueue3 />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/onaylananlar"
              element={
                <ProtectedRoute>
                  <OnaylananlarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/bisk-onay"
              element={
                <ProtectedRoute>
                  <BiskOnayPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/musteriler"
              element={
                <ProtectedRoute>
                  <CustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/sozlesmeler"
              element={
                <ProtectedRoute>
                  <SozlesmelerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/marka/benzerlik"
              element={
                <ProtectedRoute>
                  <BenzerlikArastirmasiPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/"
              element={
                <Navigate
                  to={isAuthenticated() ? "/anasayfa" : "/giris"}
                  replace
                />
              }
            />
            <Route path="*" element={<Navigate to="/giris" replace />} />
          </Routes>
        </Box>
        <Footer />
      </>
    </BulletinProvider>
  );
}
