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
  Typography,
  IconButton,
  Select,
  MenuItem,
  Container,
  useTheme,
} from '@mui/material';
import {
  Edit as EditIcon,
  Check as CheckIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import api from '../../config/api';
import MainLayout from '../Layout/MainLayout';

const OrderProcessing = () => {
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const orderStatuses = ['pending', 'processing', 'completed', 'cancelled'];

  useEffect(() => {
    fetchOrders();
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/orders/staff');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;

    try {
      await api.put(`/api/orders/${selectedOrder.id}`, {
        status,
        notes,
      });

      // Update the order in the local state
      setOrders(orders.map(order =>
        order.id === selectedOrder.id
          ? { ...order, status, notes }
          : order
      ));

      setOpen(false);
      setStatus('');
      setNotes('');
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await api.delete(`/api/orders/${orderId}`);
        setOrders(orders.filter(order => order.id !== orderId));
      } catch (error) {
        console.error('Error deleting order:', error);
      }
    }
  };

  const handleEdit = (order) => {
    setSelectedOrder(order);
    setStatus(order.status);
    setNotes(order.notes || '');
    setOpen(true);
  };

  return (
    <MainLayout>
      <Box sx={{ 
        pt: 8, 
        px: 2,
        pb: 4,
        width: '100%' 
      }}>
        <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
          Order Processing
        </Typography>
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
                    <TableCell sx={{ fontWeight: 'bold' }}>Order ID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Customer</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Total</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Notes</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>{order.id}</TableCell>
                      <TableCell>
                        {order.user.name} ({order.user.email})
                      </TableCell>
                      <TableCell>{order.product.name}</TableCell>
                      <TableCell>{order.quantity}</TableCell>
                      <TableCell>${(order.product.price * order.quantity).toFixed(2)}</TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onChange={(e) => handleEdit(order)}
                          size="small"
                        >
                          {orderStatuses.map((status) => (
                            <MenuItem key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell>{order.notes}</TableCell>
                      <TableCell>
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEdit(order)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDeleteOrder(order.id)}
                        >
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Container>

        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>Update Order</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Status"
              select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              margin="dense"
              sx={{ mb: 2 }}
            >
              {orderStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Notes"
              multiline
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              margin="dense"
              sx={{ mb: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateOrder} color="primary">
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default OrderProcessing;
