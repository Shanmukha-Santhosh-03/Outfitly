import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  SpaceDashboard,
  Checkroom,
  Style,
  MonetizationOn,
  BarChart,
  Luggage,
  Settings,
  Logout,
  Collections,
  FactCheck
} from "@mui/icons-material";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <SpaceDashboard /> },
    { name: "Wardrobe", path: "/addclothes", icon: <Checkroom /> },
    { name: "Outfit Studio", path: "/build-your-look", icon: <Style /> },
    { name: "Smart Purchase", path: "/smart-purchase", icon: <MonetizationOn /> },
    { name: "Analytics", path: "/analytics", icon: <BarChart /> },
    { name: "Purge Engine", path: "/purge-engine", icon: <FactCheck /> },
    { name: "Catalogue", path: "/catalogue", icon: <Collections /> },
    { name: "Packing", path: "/packing", icon: <Luggage /> },
    { name: "Settings", path: "/settings", icon: <Settings /> }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="w-[260px] h-screen bg-surface border-r border-[#2C2C2E] fixed left-0 top-0 flex flex-col justify-between p-6">
      <div>
        {/* Logo */}
        <div className="mb-10 cursor-pointer" onClick={() => navigate("/dashboard")}>
          <h1 className="text-3xl font-heading font-medium text-white tracking-wider">
            Outfitly<span className="text-primary">.</span>
          </h1>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col gap-2">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                location.pathname === item.path
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-text-secondary hover:text-white hover:bg-[#2C2C2E]/50"
              }`}
            >
              <span className={location.pathname === item.path ? "text-primary" : "text-text-secondary"}>
                {item.icon}
              </span>
              <span className="text-sm tracking-wide">{item.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer / Profile / Logout */}
      <div className="mt-8 border-t border-[#2C2C2E] pt-6">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-4 px-4 py-3 rounded-xl text-text-secondary hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 transition-all duration-300 w-full"
        >
          <Logout />
          <span className="text-sm tracking-wide">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
