import React from 'react';
import { AppBar, Toolbar, Typography, Chip, Box } from '@mui/material';

const Navbar = () => {
  return (
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          Product Ratings & Review Analytics
        </Typography>
        <Box>
          <Chip label="Dataset: Amazon Products" color="primary" variant="outlined" />
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
