import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AddClothes from "./pages/AddClothes/AddClothes";
import Layout from "./components/Layout";
import BuildYourLook from "./pages/BuildYourLook/BuildYourLook";
import SmartPurchase from "./pages/SmartPurchase/smartPurchase";
import Analytics from "./pages/Analytics/Analytics";
import Packing from "./pages/Packing/Packing";
import Catalogue from "./pages/Catalogue/Catalogue";
import Settings from "./pages/Settings/Settings";
import PurgeEngine from "./pages/PurgeEngine/PurgeEngine";
import IntroScreen from "./components/IntroScreen";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

function App() {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        {showIntro ? (
          <IntroScreen key="intro" />
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="w-full min-h-screen"
          >
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/addclothes" element={<AddClothes />} />
                <Route path="/build-your-look" element={<BuildYourLook />} />
                <Route path="/smart-purchase" element={<SmartPurchase />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/packing" element={<Packing />} />
                <Route path="/purge-engine" element={<PurgeEngine />} />
                <Route path="/catalogue" element={<Catalogue />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Routes>
          </motion.div>
        )}
      </AnimatePresence>
    </BrowserRouter>
  );
}

export default App;