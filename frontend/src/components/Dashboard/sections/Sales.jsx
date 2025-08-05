import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Grid,
  Chip,
  Container,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  FilterList as FilterIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import MainLayout from '../../Layout/MainLayout';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterParams, setFilterParams] = useState({
    status: '',
    startDate: '',
    endDate: '',
  });
  const [selectedSale, setSelectedSale] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    fetchSales();
    fetchSalesStats();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8080/api/orders/sales', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Raw sales data from backend:', data);
      
      if (!Array.isArray(data)) {
        console.error('Invalid response format - expected array:', data);
        throw new Error('Invalid response format from server');
      }

      // Validate each sale object
      const validatedSales = data.filter(sale => {
        if (!sale || typeof sale !== 'object') {
          console.error('Invalid sale object:', sale);
          return false;
        }
        if (!sale.id) {
          console.error('Sale missing ID:', sale);
          return false;
        }
        return true;
      });

      if (validatedSales.length < data.length) {
        console.warn(`Filtered out ${data.length - validatedSales.length} invalid sale objects`);
      }

      setSales(validatedSales);
    } catch (error) {
      console.error('Error fetching sales:', error);
      setError(`Failed to load sales: ${error.message}`);
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesStats = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/orders/sales/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const stats = await response.json();
      if (typeof stats === 'object' && stats !== null) {
        setStats(stats);
      } else {
        console.error('Invalid stats response format:', stats);
        setStats({
          totalRevenue: 0,
          totalSales: 0,
          averageOrder: 0,
          pendingOrders: 0
        });
      }
    } catch (error) {
      console.error('Error fetching sales stats:', error);
      setError(error.message);
      setStats({
        totalRevenue: 0,
        totalSales: 0,
        averageOrder: 0,
        pendingOrders: 0
      });
    }
  };

  const handleFilterOpen = () => {
    setFilterOpen(true);
  };

  const handleFilterClose = () => {
    setFilterOpen(false);
  };

  const handleApplyFilter = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/orders/sales/filter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(filterParams),
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setSales(data);
      } else {
        console.error('Invalid filter response:', data);
        setSales([]);
      }
    } catch (error) {
      console.error('Error filtering sales:', error);
      setSales([]);
    } finally {
      setFilterOpen(false);
    }
  };

  const handleView = (sale) => {
    setSelectedSale(sale);
  };

  const handleEdit = (sale) => {
    navigate(`/staff/sales/${sale.id}/edit`);
  };

  const handleDelete = async (sale) => {
    console.log('Attempting to delete sale:', sale);
    if (!sale || typeof sale !== 'object' || !sale.id) {
      setError('Invalid sale object or ID');
      return;
    }

    if (window.confirm('Are you sure you want to delete this sale?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/orders/${sale.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          throw new Error(errorData?.message || `HTTP error! status: ${response.status}`);
        }

        // Refresh sales list
        fetchSales();
      } catch (error) {
        console.error('Error deleting sale:', error);
        setError(error.message);
      }
    }
  };

  const getSalesStats = () => {
    if (!stats) return null;
    return {
      totalRevenue: stats.totalRevenue?.toFixed(2) || '0.00',
      totalSales: stats.totalSales || 0,
      averageOrder: stats.averageOrder?.toFixed(2) || '0.00',
      pendingOrders: stats.pendingOrders || 0,
    };
  };

  const renderSalesStats = () => {
    const statsData = getSalesStats();
    if (!statsData) return null;

    return (
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Total Revenue
                </Typography>
                <Typography variant="h4" component="div">
                  ${statsData.totalRevenue}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  };

  const renderSalesTable = () => {
    if (loading) {
      return (
        <TableRow>
          <TableCell colSpan={7} align="center">
            <CircularProgress />
          </TableCell>
        </TableRow>
      );
    }

    if (sales.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={7} align="center">
            No sales found
          </TableCell>
        </TableRow>
      );
    }

    return (
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Customer</TableCell>
            <TableCell>Product</TableCell>
            <TableCell>Quantity</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sales.map((sale) => (
            <TableRow key={sale.id}>
              <TableCell>{sale.id}</TableCell>
              <TableCell>{sale.user?.username || 'N/A'}</TableCell>
              <TableCell>{sale.product?.name || 'N/A'}</TableCell>
              <TableCell>{sale.quantity || 0}</TableCell>
              <TableCell>${sale.totalAmount?.toFixed(2) || '0.00'}</TableCell>
              <TableCell>
                <Chip
                  label={sale.status?.toUpperCase() || 'N/A'}
                  color={sale.status === 'completed' ? 'success' : 'warning'}
                />
              </TableCell>
              <TableCell align="right">
                <IconButton onClick={() => handleView(sale)}>
                  <VisibilityIcon />
                </IconButton>
                <IconButton onClick={() => handleEdit(sale)}>
                  <EditIcon />
                </IconButton>
                <IconButton color="error" onClick={() => handleDelete(sale)}>
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

return (
  <MainLayout>
    <Box sx={{ pt: 8, px: 2, pb: 4, width: '100%' }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
        Sales Management
      </Typography>
      <Button
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        onClick={() => navigate('/staff/sales/new')}
          sx={{ mb: 2 }}
        >
          New Sale
        </Button>
        <Grid container spacing={2}>
          <Grid xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Sales Statistics
            </Typography>
            <Container maxWidth="lg">
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Total Sales
                      </Typography>
                      <Typography variant="h4" component="div">
                        {stats?.totalSales || 'N/A'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Total Revenue
                      </Typography>
                      <Typography variant="h4" component="div">
                        ${stats?.totalRevenue || 'N/A'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Average Order Value
                      </Typography>
                      <Typography variant="h4" component="div">
                        ${stats?.averageOrderValue || 'N/A'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Box sx={{ mt: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    Sales List
                  </Typography>
                  <Box>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<AddIcon />}
                      onClick={() => navigate('/staff/sales/new')}
                      sx={{ mr: 1 }}
                    >
                      New Sale
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<FilterIcon />}
                      onClick={() => setFilterOpen(true)}
                    >
                      Filter
                    </Button>
                  </Box>
                </Box>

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
                          <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Customer</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Price</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                          <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={9} align="center">
                              <CircularProgress />
                            </TableCell>
                          </TableRow>
                        ) : error ? (
                          <TableRow>
                            <TableCell colSpan={9} align="center">
                              <Typography color="error">{error}</Typography>
                            </TableCell>
                          </TableRow>
                        ) : sales.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={9} align="center">
                              No sales found
                            </TableCell>
                          </TableRow>
                        ) : (
                          sales.map((sale) => (
                            <TableRow key={sale.id}>
                              <TableCell>{sale.id}</TableCell>
                              <TableCell>{sale.customer?.name || 'N/A'}</TableCell>
                              <TableCell>{sale.product?.name || 'N/A'}</TableCell>
                              <TableCell>{sale.quantity}</TableCell>
                              <TableCell>${sale.price}</TableCell>
                              <TableCell>
                                <Chip
                                  label={sale.status}
                                  color={sale.status === 'completed' ? 'success' : sale.status === 'cancelled' ? 'error' : 'warning'}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>{new Date(sale.date).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <IconButton
                                  size="small"
                                  onClick={() => handleView(sale)}
                                  title="View Details"
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => handleEdit(sale)}
                                  title="Edit"
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => handleDelete(sale.id)}
                                  title="Delete"
                                  color="error"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Box>
            </Container>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};
