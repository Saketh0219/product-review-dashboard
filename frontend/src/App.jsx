import { useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Container, CssBaseline } from '@mui/material';
import { useDispatch } from 'react-redux';
import { fetchCategories } from './store/productsSlice';
import { fetchAllCharts } from './store/chartsSlice';
import theme from './theme';

import Navbar from './components/Navbar';
import UploadSection from './components/UploadSection';
import StatsCards from './components/StatsCards';
import Charts from './components/Charts';
import ProductsTable from './components/ProductsTable';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchAllCharts());
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Navbar />
      <Container maxWidth="xl" sx={{ pb: 6 }}>
        <UploadSection />
        <StatsCards />
        <Charts />
        <ProductsTable />
      </Container>
    </ThemeProvider>
  );
}

export default App;
