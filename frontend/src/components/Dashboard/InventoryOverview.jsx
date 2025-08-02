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
} from '@mui/material';
import axios from 'axios';

// Create axios instance with JWT token
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});

const InventoryOverview = () => {
  const [loading, setLoading] = useState(true);
  const [inventoryStats, setInventoryStats] = useState({
    totalProducts: 0,
    totalQuantity: 0,
    lowStockProducts: 0,
    recentAdjustments: [],
  });

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const fetchInventoryData = async () => {
    try {
      // Fetch total products count
      const productsRes = await api.get('/products');
      
      // Calculate inventory statistics
      const stats = productsRes.data.reduce((acc, product) => {
        acc.totalQuantity += product.quantity;
        if (product.quantity <= product.lowStockThreshold) {
          acc.lowStockProducts++;
        }
        return acc;
      }, {
        totalProducts: productsRes.data.length,
        totalQuantity: 0,
        lowStockProducts: 0,
      });

      // Fetch recent inventory adjustments
      const adjustmentsRes = await api.get('/inventory-adjustments/recent');
      
      setInventoryStats({
        ...stats,
        recentAdjustments: adjustmentsRes.data,
      });
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStatsCards = () => {
    return [
      {
        title: 'Total Products',
        value: inventoryStats.totalProducts,
        color: '#1976d2',
      },
      {
        title: 'Total Quantity',
        value: inventoryStats.totalQuantity,
        color: '#4caf50',
      },
      {
        title: 'Low Stock',
        value: inventoryStats.lowStockProducts,
        color: '#f44336',
      },
    ].map((stat, index) => (
      <Grid item xs={12} sm={4} key={index}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              {stat.title}
            </Typography>
            <Typography variant="h4" component="div" color={stat.color}>
              {stat.value}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    ));
  };

  const renderRecentAdjustments = () => {
    if (inventoryStats.recentAdjustments.length === 0) {
      return <Typography variant="body2">No recent adjustments</Typography>;
    }

    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Previous Qty</TableCell>
              <TableCell>New Qty</TableCell>
              <TableCell>Adjusted By</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {inventoryStats.recentAdjustments.map((adjustment, index) => (
              <TableRow key={index}>
                <TableCell>{adjustment.product.name}</TableCell>
                <TableCell>{adjustment.previousQuantity}</TableCell>
                <TableCell>{adjustment.newQuantity}</TableCell>
                <TableCell>{adjustment.adjustedBy.username}</TableCell>
                <TableCell>{
                  new Date(adjustment.adjustmentDate).toLocaleDateString()
                }</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Inventory Overview
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" sx={{ mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box sx={{ display: 'flex', gap: 3, mb: 4 }}>
            {renderStatsCards()}
          </Box>

          <Paper sx={{ p: 3 }}>
            <CardHeader title="Recent Inventory Adjustments" />
            <Divider />
            <CardContent>
              {renderRecentAdjustments()}
            </CardContent>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default InventoryOverview;
