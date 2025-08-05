import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  useTheme,
} from '@mui/material';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';



const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [inventoryTrends, setInventoryTrends] = useState({});
  const [stockLevels, setStockLevels] = useState({});
  const [inventoryMetrics, setInventoryMetrics] = useState({});

  const [token, setToken] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchAnalyticsData();
    }
  }, [token]);

  const fetchAnalyticsData = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      // Fetch inventory trends
      const trendsRes = await axios.get('http://localhost:8080/api/analytics/inventory-trends', config);
      setInventoryTrends(trendsRes.data);

      // Fetch stock levels
      const stockRes = await axios.get('http://localhost:8080/api/analytics/stock-levels', config);
      setStockLevels(stockRes.data);

      // Fetch inventory metrics
      const metricsRes = await axios.get('http://localhost:8080/api/analytics/inventory-metrics', config);
      setInventoryMetrics(metricsRes.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderInventoryByCategoryTable = () => {
    const rows = Object.entries(inventoryTrends.inventoryByCategory || {}).map(([category, quantity]) => ({
      id: category,
      category,
      quantity
    }));

    const columns = [
      { field: 'category', headerName: 'Category', flex: 1 },
      { field: 'quantity', headerName: 'Quantity', type: 'number', flex: 1 }
    ];

    return (
      <Box sx={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSize={5}
          rowsPerPageOptions={[5]}
          checkboxSelection
          disableSelectionOnClick
        />
      </Box>
    );
  };

  const renderLowStockProducts = () => (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Product</TableCell>
            <TableCell>Quantity</TableCell>
            <TableCell>Threshold</TableCell>
            <TableCell>Category</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(inventoryTrends.lowStockProducts || []).map((product, index) => (
            <TableRow key={index}>
              <TableCell>{product.name}</TableCell>
              <TableCell>{product.quantity}</TableCell>
              <TableCell>{product.threshold}</TableCell>
              <TableCell>{product.category}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderStockValueTable = () => {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Stock Value</TableCell>
              <TableCell>Stock Quantity</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(stockLevels.productsByValue || []).map((product, index) => (
              <TableRow key={index}>
                <TableCell>{product.name}</TableCell>
                <TableCell>${product.value.toFixed(2)}</TableCell>
                <TableCell>{product.stock}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Analytics Dashboard
        </Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Inventory Distribution by Category
              </Typography>
              {renderInventoryByCategoryTable()}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Stock Value Summary
              </Typography>
              <Typography variant="subtitle1" gutterBottom>
                Total Stock Value: ${stockLevels.totalStockValue?.toFixed(2) || 0}
              </Typography>
              {renderStockValueTable()}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Low Stock Alerts
              </Typography>
              {renderLowStockProducts()}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Analytics;
