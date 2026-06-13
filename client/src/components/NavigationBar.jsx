import React from "react";
import logo from "../assets/StudioShodwe2.png";
import ProfileDropdown from "./ProfileDropdown";
import { useNavigate } from "react-router-dom";

const NavBar = () => {
    const navigate = useNavigate();
    return (
        <div style={{position: "sticky", top: 0, zIndex: 1000, backgroundColor: "#ffbd59", height: "65px", display: "flex", justifyContent: "space-between", alignItems: "center"}}>
            <div className="logo" onClick={() => navigate("/dashboard")} style={{cursor: "pointer", display: "flex", alignItems: "center"}}>
                <img src={logo} alt="Logo" style={{ width: "120px", height: "60px", marginLeft: "10px", marginTop: "5px" }} />
            </div>
            <div className="utilities" style={{display: "flex", alignItems: "center", gap: "30px", marginRight: "20px", fontWeight: "500", fontSize: "18px"}}>
                <p onClick={() => navigate("/dashboard")} style={{cursor: "pointer"}}>HOME</p>
                <p onClick={() => navigate("/addclothes")} style={{cursor: "pointer"}}>ADD CLOTHES</p>
                <p onClick={() => navigate("/smart-purchase")} style={{cursor: "pointer"}}>BUY NEW CLOTHES</p>
                <p onClick={() => navigate("/build-your-look")} style={{cursor: "pointer"}}>BUILD YOUR LOOK</p>
            </div>
            <div className="profile">
                 <ProfileDropdown />
            </div>

        </div>
    );
}

export default NavBar;