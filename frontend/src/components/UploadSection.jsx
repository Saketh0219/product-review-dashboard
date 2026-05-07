import React, { useState, useCallback } from 'react';
import { Paper, Typography, Box, LinearProgress, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useDropzone } from 'react-dropzone';
import { useDispatch } from 'react-redux';
import { fetchProducts, fetchCategories } from '../store/productsSlice';
import { fetchAllCharts } from '../store/chartsSlice';
import api from '../api/axios';

const UploadSection = () => {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await api.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const data = response.data;
      if (data.success) {
        setMessage(`Success: Inserted ${data.inserted}, Updated ${data.updated}, Skipped ${data.skipped} rows.`);
        dispatch(fetchProducts({}));
        dispatch(fetchCategories());
        dispatch(fetchAllCharts());
      } else {
        setError(data.message || 'Upload failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during upload');
    } finally {
      setUploading(false);
    }
  }, [dispatch]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false
  });

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h6" gutterBottom>Import Dataset</Typography>
      
      <Box 
        {...getRootProps()} 
        sx={{ 
          border: '2px dashed', 
          borderColor: isDragActive ? 'primary.main' : 'divider',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          bgcolor: isDragActive ? 'action.hover' : 'background.default',
          transition: 'all 0.2s ease',
          '&:hover': {
            bgcolor: 'action.hover',
            borderColor: 'primary.main'
          }
        }}
      >
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
        <Typography variant="body1">
          {isDragActive ? "Drop the file here..." : "Drag 'n' drop a .csv or .xlsx file here, or click to select"}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Only .xlsx and .csv files are supported
        </Typography>
      </Box>

      {uploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
            Uploading and processing...
          </Typography>
        </Box>
      )}

      {message && (
        <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
      )}
    </Paper>
  );
};

export default UploadSection;
