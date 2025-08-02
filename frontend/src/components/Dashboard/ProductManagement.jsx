import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Typography,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Cancel as CancelIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import axios from 'axios';

// Create axios instance with auth configuration
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    stock: 0,
    price: 0,
    lowStockThreshold: 0,
    description: '',
    categoryId: '',
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/api/products');
      console.log('Fetched products:', response.data);
      setProducts(response.data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      let errorMessage = 'Failed to fetch products. Please try again later.';
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      }
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      console.log('Fetched categories:', response.data);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      let errorMessage = 'Failed to fetch categories. Please try again later.';
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      }
      setError(errorMessage);
    }
  };

  const handleOpen = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setFormData({
        name: product.name,
        stock: product.stock,
        price: product.price,
        lowStockThreshold: product.lowStockThreshold || 0,
        description: product.description || '',
        categoryId: product.category?.id || '',
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        name: '',
        stock: 0,
        price: 0,
        lowStockThreshold: 0,
        description: '',
        categoryId: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedProduct(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    setError(null);
    setIsSaving(true);
    
    // Basic validation
    if (!formData.name.trim()) {
      setError('Product name is required');
      return;
    }
    if (formData.price <= 0) {
      setError('Price must be greater than 0');
      return;
    }
    if (formData.stock < 0) {
      setError('Stock cannot be negative');
      return;
    }
    if (!formData.categoryId) {
      setError('Category is required');
      return;
    }

    try {
      const url = selectedProduct ? `/api/products/${selectedProduct.id}` : '/api/products';
      const method = selectedProduct ? 'PUT' : 'POST';
      
      // Find the selected category and create the category object
      const selectedCategory = categories.find(cat => cat.id === formData.categoryId);
      if (!selectedCategory) {
        throw new Error('Selected category not found');
      }
      
      // Prepare the product data with proper category mapping
      const productData = {
        name: formData.name.trim(),
        stock: parseInt(formData.stock),
        price: parseFloat(formData.price),
        lowStockThreshold: parseInt(formData.lowStockThreshold),
        description: formData.description.trim(),
        category: selectedCategory
      };
      
      const response = await api.request({
        url: url,
        method: method,
        data: productData,
      });
      
      handleClose();
      await fetchProducts();
      setSuccessMessage(selectedProduct ? 'Product updated successfully' : 'Product created successfully');
      setError(null);
    } catch (error) {
      console.error('Error saving product:', error);
      if (error.response?.status === 403) {
        setError('You do not have permission to update products. Only admins and staff can perform this action.');
      } else if (error.response?.status === 404) {
        setError('Product not found. It may have been deleted already.');
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to save product. Please try again later.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    try {
      const confirmed = window.confirm('Are you sure you want to delete this product? This action cannot be undone.');
      if (!confirmed) return;

      setError(null);
      setIsLoading(true);
      
      const response = await api.delete(`/api/products/${productId}`);
      console.log('Delete response:', response);
      
      // Fetch products and show success message
      await fetchProducts();
      setSuccessMessage('Product deleted successfully');
      setError(null);
    } catch (error) {
      console.error('Error deleting product:', error);
      if (error.response?.status === 404) {
        setError('Product not found. It may have been deleted already.');
      } else if (error.response?.status === 403) {
        setError('You do not have permission to delete products. Only admins can perform this action.');
      } else {
        setError('Failed to delete product. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Product Management</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add New Product
        </Button>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Box sx={{ p: 2, color: 'error.main' }}>
          <Typography variant="body1">{error}</Typography>
        </Box>
      ) : (
        <Paper sx={{ p: 2, width: '100%' }}>
          <TableContainer>
            <Table sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Stock</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Price</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', width: '15%' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.length > 0 ? (
                  products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>{product.stock}</TableCell>
                      <TableCell>${product.price.toFixed(2)}</TableCell>
                      <TableCell>{product.description}</TableCell>
                      <TableCell>{product.category?.name || 'N/A'}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleOpen(product)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(product.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ textAlign: 'center' }}>
                      No products found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{selectedProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Category</InputLabel>
              <Select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                label="Category"
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Stock"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Low Stock Threshold"
              name="lowStockThreshold"
              type="number"
              value={formData.lowStockThreshold}
              onChange={handleChange}
              InputProps={{ inputProps: { min: 0 } }}
            />
            <TextField
              fullWidth
              label="Description"
              name="description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleChange}
            />
            {/* TODO: Add Category selection once Category API is available */}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} startIcon={<CancelIcon />}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary" startIcon={<SaveIcon />}>
            {selectedProduct ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductManagement;
