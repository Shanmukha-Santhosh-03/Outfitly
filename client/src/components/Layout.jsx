import React from "react";
import { Outlet, Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Person } from "@mui/icons-material";

const Layout = () => {
  return (
    <div className="flex min-h-screen bg-background text-text-primary font-body">
      {/* Fixed Sidebar */}
      <Sidebar />
      
      {/* Top Right Profile Icon */}
      <div className="fixed top-8 right-8 z-40">
        <Link 
          to="/settings" 
          className="w-12 h-12 rounded-2xl bg-surface border border-[#2C2C2E] flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/50 hover:shadow-[0_0_20px_rgba(200,169,106,0.15)] transition-all group"
        >
          <Person />
        </Link>
      </div>

      {/* Main Content Area - margin left to offset fixed sidebar */}
      <main className="ml-[260px] flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
