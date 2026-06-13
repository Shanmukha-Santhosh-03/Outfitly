import React, { useState } from "react";
import {
  Avatar,
  Menu,
  MenuItem,
  Typography,
  Divider,
  Box
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const ProfileDropdown = () => {
  const navigate = useNavigate();

  const user = {
    name: "Tharun Vishal",
    email: "tharun@email.com"
  };

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <>
      {/* Profile Button */}
      <Box
        onClick={handleClick}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          cursor: "pointer",
          padding: "6px 10px",
          borderRadius: 2,
          "&:hover": {
            backgroundColor: "#f5f5f5"
          }
        }}
      >

        <Avatar sx={{ width: "36px", height: "36px", bgcolor: "#1976d2" }}>
          {user.name.charAt(0)}
        </Avatar>
              <p style={{fontWeight: 500}}>
                {user.name}
              </p>
      </Box>

      {/* Dropdown */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 220,
            p: 1
          }
        }}
      >
        <Box px={2} py={1}>
          <Typography fontWeight={600}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
        </Box>

        <Divider />

        <MenuItem
          onClick={() => {
            handleClose();
            navigate("/profile");
          }}
        >
          My Profile
        </MenuItem>

        <MenuItem
          onClick={() => {
            handleClose();
            handleLogout();
          }}
          sx={{ color: "error.main" }}
        >
          Logout
        </MenuItem>
      </Menu>
    </>
  );
};

export default ProfileDropdown;
