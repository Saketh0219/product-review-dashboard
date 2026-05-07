import React, { useEffect, useState, useCallback } from 'react';
import { 
  Paper, Typography, Box, TextField, Select, MenuItem, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  TablePagination, Chip, Tooltip, Skeleton, InputLabel, FormControl 
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import InboxIcon from '@mui/icons-material/Inbox';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/productsSlice';

// A simple debounce utility function
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const ProductsTable = () => {
  const dispatch = useDispatch();
  const { items, total, page, loading, categories } = useSelector((state) => state.products);

  const [localSearch, setLocalSearch] = useState('');
  const search = useDebounce(localSearch, 400);
  const [category, setCategory] = useState('');
  const [minRating, setMinRating] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchParams = useCallback(() => {
    dispatch(fetchProducts({
      page: currentPage,
      limit: rowsPerPage,
      search,
      category: category === 'All Categories' ? '' : category,
      minRating: minRating === 'All' ? '' : minRating
    }));
  }, [dispatch, currentPage, rowsPerPage, search, category, minRating]);

  useEffect(() => {
    fetchParams();
  }, [fetchParams]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, minRating]);

  const handleChangePage = (event, newPage) => {
    // MUI TablePagination is 0-indexed, our API is 1-indexed
    setCurrentPage(newPage + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setLocalSearch('');
    setCategory('');
    setMinRating('');
    setCurrentPage(1);
  };

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h6" gutterBottom>All Products</Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          label="Search by product name"
          variant="outlined"
          size="small"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          sx={{ width: 280 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="category-select-label">Category</InputLabel>
          <Select
            labelId="category-select-label"
            value={category}
            label="Category"
            onChange={(e) => setCategory(e.target.value)}
          >
            <MenuItem value="All Categories">All Categories</MenuItem>
            {categories.map((c, i) => (
              <MenuItem key={i} value={c}>{c}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="rating-select-label">Min Rating</InputLabel>
          <Select
            labelId="rating-select-label"
            value={minRating}
            label="Min Rating"
            onChange={(e) => setMinRating(e.target.value)}
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value={1}>1+</MenuItem>
            <MenuItem value={2}>2+</MenuItem>
            <MenuItem value={3}>3+</MenuItem>
            <MenuItem value={4}>4+</MenuItem>
            <MenuItem value={5}>5</MenuItem>
          </Select>
        </FormControl>

        <Button variant="outlined" onClick={handleClearFilters}>
          Clear Filters
        </Button>
      </Box>

      <TableContainer>
        <Table sx={{ minWidth: 650 }} size="small">
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Product Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Rating Count</TableCell>
              <TableCell>Discounted Price</TableCell>
              <TableCell>Actual Price</TableCell>
              <TableCell>Discount %</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              // Loading skeletons
              Array.from(new Array(5)).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {Array.from(new Array(8)).map((_, colIndex) => (
                    <TableCell key={`skeleton-col-${colIndex}`}>
                      <Skeleton animation="wave" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : items.length === 0 ? (
              // Empty state
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                  <InboxIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body1" color="text.secondary">
                    No products found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              // Data rows
              items.map((row, index) => {
                const shortName = row.product_name && row.product_name.length > 40 
                  ? row.product_name.substring(0, 40) + '...' 
                  : row.product_name;

                return (
                  <TableRow key={row.id || index} hover>
                    <TableCell>{(page - 1) * rowsPerPage + index + 1}</TableCell>
                    <TableCell>
                      <Tooltip title={row.product_name || ''} arrow placement="top">
                        <Box component="span" sx={{ cursor: 'pointer' }}>
                          {shortName}
                        </Box>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Chip label={row.category || 'N/A'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <StarIcon sx={{ color: '#f59e0b', fontSize: 16, mr: 0.5 }} />
                        {row.rating || 'N/A'}
                      </Box>
                    </TableCell>
                    <TableCell>{row.rating_count || 0}</TableCell>
                    <TableCell>{row.discounted_price !== null ? `$${row.discounted_price}` : 'N/A'}</TableCell>
                    <TableCell>{row.actual_price !== null ? `$${row.actual_price}` : 'N/A'}</TableCell>
                    <TableCell>{row.discount_percentage !== null ? `${row.discount_percentage}%` : 'N/A'}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 20, 50]}
        component="div"
        count={total || 0}
        rowsPerPage={rowsPerPage}
        page={page - 1} // MUI uses 0-indexed page
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};

export default ProductsTable;
