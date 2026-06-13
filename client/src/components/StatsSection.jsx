import React from "react";
import { Grid, Card, CardContent, Typography } from "@mui/material";


const StatCard = ({ label, value }) => {

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 0,
        border: "1px solid #ddd",
        transition: "0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
        },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "250px",
      }}
    >
      <CardContent style={{display: "flex", justifyContent: "center", flexDirection: "column", alignItems: "center", paddingBottom: "10px"}}>
        <p color="text.secondary">
          {label}
        </p>

        <p style={{fontWeight: 600, fontSize: "20px"}}>
          {value}
        </p>
      </CardContent>
    </Card>
  );
};

const StatsSection = ({ stats }) => {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "16px" }}>
      <div style={{ flex: 1, minWidth: "200px" }}>
        <StatCard label="Total Items" value={stats?.totalItems || 0} />
      </div>

      <div style={{ flex: 1, minWidth: "200px" }}>
        <StatCard label="Tops" value={stats?.tops || 0} />
      </div>

      <div style={{ flex: 1, minWidth: "200px" }}>
        <StatCard label="Bottoms" value={stats?.bottoms || 0} />
      </div>

      <div style={{ flex: 1, minWidth: "200px" }}>
        <StatCard label="Accessories" value={stats?.accessories || 0} />
      </div>
    </div>
  );
};

export default StatsSection;
