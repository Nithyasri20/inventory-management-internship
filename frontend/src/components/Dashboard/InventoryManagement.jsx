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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Select,
  MenuItem,
  Container,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../../config/api';
import MainLayout from '../Layout/MainLayout';

const InventoryManagement = () => {
  const theme = useTheme();
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    categoryId: '',
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setIsAdmin(user.role === 'ADMIN');
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/api/products');
      const transformedProducts = response.data.map(product => ({
        ...product,
        category: product.category ? {
          id: product.category.id,
          name: product.category.name
        } : null
      }));
      setProducts(transformedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      alert('Failed to fetch products. Please try again later.');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      alert('Failed to fetch categories. Please try again later.');
    }
  };

  const handleAdd = () => {
    if (!isAdmin) {
      alert('Only administrators can add new products.');
      return;
    }
    setSelectedProduct(null);
    setForm({
      name: '',
      description: '',
      price: '',
      stock: '',
      categoryId: '',
    });
    setOpen(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      categoryId: product.category?.id || '',
    });
    setOpen(true);
  };

  const handleDelete = async (productId) => {
    if (!isAdmin) {
      alert('Only administrators can delete products.');
      return;
    }
    try {
      await api.delete(`/api/products/${productId}`);
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product. Please try again later.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare the product data with all required fields
      const productData = {
        id: selectedProduct ? selectedProduct.id : null,
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        categoryId: parseInt(form.categoryId)
      };

      if (selectedProduct) {
        // Update existing product
        await api.put(`/api/products/${selectedProduct.id}`, productData);
      } else {
        if (!isAdmin) {
          alert('Only administrators can add new products.');
          return;
        }
        // Create new product
        await api.post('/api/products', productData);
      }
      
      // Fetch updated products and close dialog
      fetchProducts();
      setOpen(false);
      
      // Show success message
      alert('Product saved successfully!');
    } catch (error) {
      console.error('Error saving product:', error);
      if (error.response && error.response.data) {
        alert(`Error: ${error.response.data.message || 'Failed to save product. Please try again later.'}`);
      } else {
        alert('Failed to save product. Please check your internet connection and try again.');
      }
    }
  };

  return (
    <MainLayout>
      <Box p={3}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h4">Inventory Management</Typography>
          {isAdmin && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleAdd}
            >
              Add Product
            </Button>
          )}
          <Box sx={{ p: 3, width: '100%' }}>
            <Container maxWidth="lg">
              <Paper
                sx={{
                  p: 3,
                  bgcolor: 'background.paper',
                  boxShadow: 2,
                  borderRadius: 2,
                  mb: 3
                }}
              >
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Product ID</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Price</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Stock</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {products.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>{product.id}</TableCell>
                          <TableCell>{product.name}</TableCell>
                          <TableCell>{product.description}</TableCell>
                          <TableCell>${product.price}</TableCell>
                          <TableCell>{product.stock}</TableCell>
                          <TableCell>{product.category?.name || 'N/A'}</TableCell>
                          <TableCell>
                            <IconButton
                              color="primary"
                              onClick={() => handleEdit(product)}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(product.id)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Container>
          </Box>
        </Box>
      </Box>
    </MainLayout>
  );
};

export default InventoryManagement;
