import React, { useEffect, useState } from "react";
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const RecentItemsSection = () => {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await API.get("/dashboard/recent");
        setItems(res.data);
      } catch (error) {
        console.error("Error fetching recent items:", error);
      }
    };

    fetchRecent();
  }, []);

  return (
    <Box mt={5}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h6" fontWeight={600}>
          Recent Additions
        </Typography>

        <Button size="small" onClick={() => navigate("/wardrobe")}>
          View All
        </Button>
      </Box>

      <Grid container spacing={5}>
        {items.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item._id}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              }}
            >
              <CardMedia
                component="img"
                image={item.imageUrl}
                alt={item.attributes.type}
                sx={{
                  height: 400,
                  objectFit: "cover",
                }}
              />

              <CardContent>
                <Typography fontWeight={500}>{item.attributes.type}</Typography>

                <Typography variant="body2" color="text.secondary">
                  {item.attributes.category}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default RecentItemsSection;
