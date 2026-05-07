import React, { useMemo } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useSelector } from 'react-redux';

const StatsCards = () => {
  const { total, categories } = useSelector((state) => state.products);
  const { avgRating, topReviewed } = useSelector((state) => state.charts);

  const averageRating = useMemo(() => {
    if (!avgRating || avgRating.length === 0) return 0;
    const sum = avgRating.reduce((acc, curr) => acc + curr.avg_rating, 0);
    return (sum / avgRating.length).toFixed(2);
  }, [avgRating]);

  const topProduct = useMemo(() => {
    if (!topReviewed || topReviewed.length === 0) return 'N/A';
    const name = topReviewed[0].product_name || '';
    return name.length > 20 ? name.substring(0, 20) + '...' : name;
  }, [topReviewed]);

  const cards = [
    { label: 'Total Products', value: total, icon: <InventoryIcon fontSize="large" color="primary" /> },
    { label: 'Total Categories', value: categories.length, icon: <CategoryIcon fontSize="large" color="primary" /> },
    { label: 'Avg Rating', value: averageRating, icon: <StarIcon fontSize="large" sx={{ color: '#f59e0b' }} /> },
    { label: 'Highest Reviewed', value: topProduct, icon: <EmojiEventsIcon fontSize="large" sx={{ color: '#10b981' }} /> },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {cards.map((card, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', height: '100%' }}>
            <Box sx={{ mr: 2 }}>
              {card.icon}
            </Box>
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {card.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {card.label}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export default StatsCards;
