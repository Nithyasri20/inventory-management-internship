import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  useTheme,
  useMediaQuery,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';

const EditSale = () => {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [product, setProduct] = useState(null);

  const fetchSale = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8080/api/orders/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSale(data);
    } catch (error) {
      console.error('Error fetching sale:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/products', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
    }
  };

  const handleUpdate = async () => {
    if (!sale) {
      setError('Sale data not loaded');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8080/api/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          status: sale.status,
          notes: sale.notes
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update sale: ${errorText}`);
      }

      const updatedSale = await response.json();
      setSale(updatedSale);
      navigate('/staff/sales');
    } catch (error) {
      console.error('Error updating sale:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSale();
    fetchProducts();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!sale) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" component="h2">
          Sale Not Found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
        Edit Sale #{id}
      </Typography>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Sale Information
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Customer Name"
              value={sale.user?.name || 'N/A'}
              disabled
              sx={{ mb: 2 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Total Amount"
              value={`$${sale.totalAmount.toFixed(2)}`}
              disabled
              sx={{ mb: 2 }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Status"
              select
              value={sale.status}
              onChange={(e) => setSale({ ...sale, status: e.target.value })}
              sx={{ mb: 2 }}
            >
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </TextField>
          </Grid>
        </Grid>

        <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
          Products
        </Typography>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sale?.items && sale.items.length > 0 ? (
                sale.items.map((item) => (
                  <TableRow key={item.productId}>
                    <TableCell>
                      {products.find(p => p.id === item.productId)?.name || 'Unknown Product'}
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = sale.items.map(i =>
                            i.productId === item.productId
                              ? { ...i, quantity: parseInt(e.target.value) || 1 }
                              : i
                          );
                          setSale({ ...sale, items: newItems });
                        }}
                        size="small"
                        sx={{ width: '60px' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      ${products.find(p => p.id === item.productId)?.price || 0}
                    </TableCell>
                    <TableCell align="right">
                      ${item.quantity * (products.find(p => p.id === item.productId)?.price || 0)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No products in this sale
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            color="error"
            onClick={() => navigate('/staff/sales')}
          >
            Cancel
          </Button>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              color="error"
              onClick={() => navigate('/staff/sales')}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdate}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Update Sale'}
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default EditSale;
