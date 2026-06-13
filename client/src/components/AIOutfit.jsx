import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Alert,
  CircularProgress,
} from "@mui/material";
import API from "../api/axios";

const AIOutfit = () => {
  const [prompt, setPrompt] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateOutfits = async () => {
    try {
      setLoading(true);

      const res = await API.post("ai/generate", {
        text: prompt,
      });

      setData(res.data);
    } catch (err) {
      alert("Failed to generate outfits");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 4, fontFamily: "Poppins" }}>
      {/* Input Section */}
      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Describe what you want to wear..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          sx={{
            "& .MuiInputBase-input": {
              fontFamily: "'Poppins', sans-serif",
            },
            "& .MuiInputBase-input::placeholder": {
              fontFamily: "'Poppins', sans-serif",
              opacity: 1,
            },
          }}
        />
        <Button
          variant="contained"
          onClick={generateOutfits}
          disabled={loading}
          sx={{
            fontFamily: "Poppins",
            textTransform: "none",
            fontSize: "16px",
            boxShadow: "none",
            px: "30px",
            fontWeight: "500",
          }}
        >
          Generate
        </Button>
      </Box>

      {/* Loading */}
      {loading && <CircularProgress />}

      {/* Message Banner */}
      {data?.wardrobeGrouped?.message && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {data.wardrobeGrouped.message}
        </Alert>
      )}

      {/* Outfit Grid */}
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
      <Grid container spacing={5}>
        {data?.wardrobeGrouped?.outfits?.map((outfit, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
              <CardContent>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ fontWeight: 600 }}>
                    Outfit Option {index + 1}
                  </div>

                  <div style={{ fontSize: 14, color: "#666" }}>
                    Score: {outfit.score}
                  </div>
                </div>
              </CardContent>

              <Grid container>
                {outfit.top && (
                  <Grid item xs={6}>
                    <CardMedia
                      component="img"
                      image={outfit.top.imageUrl}
                      alt="Top"
                      sx={{ height: 180, width: "100%", objectFit: "cover" }}
                    />
                  </Grid>
                )}

                {outfit.bottom && (
                  <Grid item xs={6}>
                    <CardMedia
                      component="img"
                      image={outfit.bottom.imageUrl}
                      alt="Bottom"
                      sx={{ height: 180, width: "100%", objectFit: "cover" }}
                    />
                  </Grid>
                )}

                {outfit.layer && (
                  <Grid item xs={6}>
                    <CardMedia
                      component="img"
                      image={outfit.layer.imageUrl}
                      alt="Layer"
                      sx={{ height: 180, width: "100%", objectFit: "cover" }}
                    />
                  </Grid>
                )}

                {outfit.footwear && (
                  <Grid item xs={6}>
                    <CardMedia
                      component="img"
                      image={outfit.footwear.imageUrl}
                      alt="Footwear"
                      sx={{ height: 180, width: "100%", objectFit: "cover" }}
                    />
                  </Grid>
                )}
              </Grid>
            </Card>
          </Grid>
        ))}
      </Grid>
      </div>
    </Box>
  );
};

export default AIOutfit;
