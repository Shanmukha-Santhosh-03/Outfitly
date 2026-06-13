import React, { useState } from "react";
import API from "../api/axios";
import { Button } from "@mui/material";

const OutfitGenerator = () => {
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateOutfits = async () => {
    try {
      setLoading(true);
      const res = await API.get("outfits/generate");
      setOutfits(res.data);
    } catch (err) {
      alert("Failed to generate outfits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button
        variant="contained"
        onClick={generateOutfits}
        disabled={loading}
        sx={{
          fontFamily: "Poppins",
          textTransform: "none",
          fontSize: "16px",
          boxShadow: "none",
          px: "40px",
        }}
      >
        {loading ? "Generating..." : "Generate Outfits"}
      </Button>

      <div style={{marginTop: "20px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap"}}>
        {outfits.length === 0 && !loading && <p></p>}
         {outfits.map((outfit, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "20px",
              border: "1px solid #ddd",
              padding: "10px",
              borderRadius: "8px",
              width: "fit-content",
              backgroundColor: "#ffbd59", 
              alignItems: "center",
            }}
          >
            <img
              src={outfit.top.imageUrl}
              alt="top"
              style={{ width: "120px", height: "150px", objectFit: "contain", borderRadius: "10px" }}
            />
            <img
              src={outfit.bottom.imageUrl}
              alt="bottom"
              style={{ width: "120px", height: "150px", objectFit: "contain", borderRadius: "10px" }}
            />
            <div>
              <p>Score: {outfit.score}</p>
              <p>{outfit.top.color} top + {outfit.bottom.color} bottom</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OutfitGenerator;
