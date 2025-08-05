import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Client } from '@stomp/stompjs';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Paper,
  Grid,
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  Receipt as ReceiptIcon,
  AddShoppingCart as AddShoppingCartIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import '../dashboard/Dashboard.css';

const UserDashboard = forwardRef((props, ref) => {
  const [activeTab, setActiveTab] = useState(0);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState(null);
  const stompClientRef = useRef(new Client({}));

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    fetchUser();

    // Initialize WebSocket connection
    const initializeWebSocket = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await fetch('http://localhost:8080/api/auth/user', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Origin': 'http://localhost:5173'
          },
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error('Invalid token');
        }

        // Initialize STOMP client only if token is valid
        stompClientRef.current.configure({
          brokerURL: 'ws://localhost:8080/ws',
          connectHeaders: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          reconnectDelay: 5000,
          heartbeatIncoming: 4000,
          heartbeatOutgoing: 4000,
          debug: (str) => console.log(str),
          onConnect: () => {
            console.log('Connected to STOMP broker');
            // Subscribe to user-specific order updates
            const userEmail = localStorage.getItem('userEmail');
            if (userEmail) {
              stompClientRef.current.subscribe(`/topic/orders/${userEmail}`, (message) => {
                const updatedOrder = JSON.parse(message.body);
                setOrders(prevOrders => 
                  prevOrders.map(order => 
                    order.id === updatedOrder.id ? updatedOrder : order
                  )
                );
              });
            }
          },
          onStompError: (error) => {
            console.error('STOMP error:', error);
            setError('Error connecting to WebSocket server. Please try again again.');
            // Attempt to reconnect after 2 seconds
            setTimeout(() => {
              stompClientRef.current.activate();
            }, 2000);
          }
        });
      } catch (error) {
        console.error('Token validation failed:', error);
        setError('Invalid session. Please login again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userEmail');
        navigate('/login');
      }
    };

    initializeWebSocket();

    // Clean up WebSocket connection
    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, []);

  // Remove duplicate useEffect since we already have one that handles these fetches
  // All data fetching is handled in the main useEffect along with WebSocket initialization

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('http://localhost:8080/api/products', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || response.statusText || 'Failed to fetch products');
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid response format');
      }
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      // Clear any existing error before fetching
      setError('');
      
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // First validate token by fetching user info from auth endpoint
      const response = await fetch('http://localhost:8080/api/auth/user', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.message || `Authentication failed: ${response.status}`;
        
        if (errorMessage.includes('Invalid token')) {
          setError(errorMessage);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('userEmail');
          navigate('/login');
          return;
        }
        
        console.error('Auth error:', errorMessage);
        throw new Error(errorMessage);
      }

      const userData = await response.json();
      setUser(userData);
    } catch (error) {
      console.error('Error fetching user:', error);
      setError(error.message);
      // Only redirect to login if it's a critical error (like token invalidation)
      if (error.message.includes('Invalid token')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userEmail');
        navigate('/login');
      }
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('http://localhost:8080/api/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || response.statusText || 'Failed to fetch orders');
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid response format');
      }
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError(error.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('http://localhost:8080/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity: orderQuantity,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || response.statusText || 'Failed to add to cart');
      }

      const order = await response.json();
      setOrders(prevOrders => [...prevOrders, order]);
      setSuccess('Product added to cart successfully!');
      setOpenDialog(false);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setError(error.message);
    }
  };

  useImperativeHandle(ref, () => ({
    setActiveTab: (tabIndex) => setActiveTab(tabIndex)
  }));

  return (
    <Box className="dashboard-container">
      <Typography variant="h4" component="h1" sx={{ mb: 4, color: '#4a4aff' }}>
        User Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Paper sx={{ mt: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<ShoppingCartIcon />} label="Products" />
          <Tab icon={<ReceiptIcon />} label="My Orders" />
          <Tab icon={<PersonIcon />} label="Profile" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <Grid container spacing={3} columns={12}>
          {loading ? (
            <Grid span={12} sx={{ textAlign: 'center' }}>
              <CircularProgress />
            </Grid>
          ) : products.length === 0 ? (
            <Grid span={12} sx={{ textAlign: 'center', padding: '20px' }}>
              <Typography variant="h6" color="text.secondary">
                No products available
              </Typography>
            </Grid>
          ) : (
            products.map((product) => (
              <Grid span={4} key={product.id}>
                <Card className="dashboard-card">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {product.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {product.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Typography variant="body2">
                        Price: ${product.price}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Typography variant="body2">
                        Stock: {product.stock}
                      </Typography>
                    </Box>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      onClick={() => {
                        setSelectedProduct(product);
                        setOpenDialog(true);
                      }}
                      disabled={product.stock <= 0}
                      sx={{ mt: 2 }}
                    >
                      {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      ) : activeTab === 1 ? (
        <Grid container spacing={3} columns={12}>
          {loading ? (
            <Grid span={12} sx={{ textAlign: 'center' }}>
              <CircularProgress />
            </Grid>
          ) : orders.length === 0 ? (
            <Grid span={12} sx={{ textAlign: 'center', padding: '20px' }}>
              <Typography variant="h6" color="text.secondary">
                No orders placed yet
              </Typography>
            </Grid>
          ) : (
            orders.map((order) => (
              <Grid span={12} key={order.id}>
                <Card className="dashboard-card">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Order #{order.id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Product: {order.product.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Quantity: {order.quantity}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Total: ${order.product.price * order.quantity}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Status: {order.status}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Date: {new Date(order.createdAt).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      ) : activeTab === 2 ? (
        <Grid container spacing={3} columns={12}>
          <Grid span={12}>
            <Card className="dashboard-card">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Profile Information
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Username: {user?.username || 'Not set'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Email: {user?.email}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Role: USER
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : null}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Add to Cart</DialogTitle>
        <DialogContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {selectedProduct?.name}
          </Typography>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Description: {selectedProduct?.description}
          </Typography>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Price: ${selectedProduct?.price}
          </Typography>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Stock: {selectedProduct?.stock}
          </Typography>
          <TextField
            label="Quantity"
            type="number"
            value={orderQuantity}
            onChange={(e) => setOrderQuantity(Number(e.target.value) || 1)}
            sx={{ mt: 2, width: '100%' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddToCart}
            disabled={selectedProduct?.stock <= 0}
          >
            Add to Cart
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});

export default UserDashboard;
