import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Tooltip,
  MenuItem,
  IconButton,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Chip,
  Tabs,
  Tab,
  Container,
  Alert,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import MoneyIcon from '@mui/icons-material/AttachMoney';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import BarChartIcon from '@mui/icons-material/BarChart';
import PieChartIcon from '@mui/icons-material/PieChart';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import '../sections/DashboardSection.css';
import MainLayout from '../../Layout/MainLayout';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reportType: 'sales',
  });
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Fetch active reports
      const reportsResponse = await fetch('http://localhost:8080/api/reports', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET'
      });

      if (!reportsResponse.ok) {
        const errorData = await reportsResponse.json().catch(() => ({}));
        throw new Error(`API Error: ${reportsResponse.status} - ${errorData.message || 'Failed to fetch reports'}`);
      }

      const reportsData = await reportsResponse.json();
      setReports(reportsData);

      // Fetch history
      const historyResponse = await fetch('http://localhost:8080/api/reports/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET'
      });

      if (!historyResponse.ok) {
        const errorData = await historyResponse.json().catch(() => ({}));
        throw new Error(`API Error: ${historyResponse.status} - ${errorData.message || 'Failed to fetch history'}`);
      }

      const historyData = await historyResponse.json();
      setHistory(historyData);
      setError('');
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError(error.message || 'Failed to fetch reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (reportType) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:8080/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: reportType,
          data: {}, // Empty data object as required by ReportDTO
          id: null,
          status: null,
          createdAt: null
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API Error: ${response.status} - ${errorData.message || 'Failed to generate report'}`);
      }

      const data = await response.json();
      setReports(prev => {
        const filtered = prev.filter(report => report.type !== data.type);
        return [...filtered, data];
      });
      setError('');
    } catch (error) {
      console.error('Error generating report:', error);
      setError(error.message || 'Failed to generate report. Please try again.');
    }
  };

  const handleExportReport = async (reportId) => {
    try {
      const response = await fetch(`http://localhost:8080/api/reports/${reportId}/export`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.blob();
      const url = window.URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`http://localhost:8080/api/reports/${reportId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API Error: ${response.status} - ${errorData.message || 'Failed to delete report'}`);
      }

      // Remove from local state
      setReports(prev => prev.filter(report => report.id !== reportId));
      setError('');
    } catch (error) {
      console.error('Error deleting report:', error);
      setError(error.message || 'Failed to delete report. Please try again.');
    }
  };

  const getReportStats = (report) => {
    if (!report || !report.data) return null;

    switch (report.type) {
      case 'sales':
        return {
          title: 'Sales Report',
          icon: <MoneyIcon color="primary" />,
          metrics: [
            { label: 'Total Revenue', value: `$${Number(report.data.totalRevenue)?.toFixed(2) || 'N/A'}` },
            { label: 'Number of Sales', value: Number(report.data.totalSales) || 'N/A' },
            { label: 'Average Sale', value: `$${Number(report.data.averageSale)?.toFixed(2) || 'N/A'}` },
          ],
        };
      case 'inventory':
        return {
          title: 'Inventory Report',
          icon: <ShoppingCartOutlinedIcon color="primary" />,
          metrics: [
            { label: 'Total Stock Value', value: `$${Number(report.data.totalValue)?.toFixed(2) || 'N/A'}` },
            { label: 'Low Stock Items', value: Number(report.data.lowStockItems) || 'N/A' },
            { label: 'Total Items', value: Number(report.data.totalItems) || 'N/A' },
          ],
        };
      case 'orders':
        return {
          title: 'Orders Report',
          icon: <BarChartIcon color="primary" />,
          metrics: [
            { label: 'Total Orders', value: Number(report.data.totalOrders) || 'N/A' },
            { label: 'Pending Orders', value: Number(report.data.pendingOrders) || 'N/A' },
            { label: 'Completed Orders', value: Number(report.data.completedOrders) || 'N/A' },
          ],
        };
      default:
        return null;
    }
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedReport(null);
  };

  return (
    <MainLayout>
      <Box sx={{ pt: 8, px: 2, pb: 4, width: '100%' }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <CircularProgress />
          </Box>
        )}
        <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
          Reports & Analytics
        </Typography>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ mb: 3 }}
        >
          <Tab label="Sales Reports" value={0} />
          <Tab label="Inventory Reports" value={1} />
          <Tab label="Customer Reports" value={2} />
        </Tabs>
        
        {/* Report Generation Section */}
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 3 }}>
                {tabValue === 0 ? 'Sales Reports' : 
                 tabValue === 1 ? 'Inventory Reports' : 
                 'Customer Reports'}
              </Typography>
            </Grid>
            {reports.length > 0 ? (
              reports.map((report, index) => (
                <Grid key={index} xs={12} md={4}>
                  <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                  {getReportStats(report)?.icon}
                  <Typography variant="h6" sx={{ mb: 0 }}>
                    {getReportStats(report)?.title}
                  </Typography>
                </Box>
                <CardContent sx={{ flexGrow: 1, pt: 0 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {report.description || 'View detailed analytics and trends'}
                  </Typography>
                  {getReportStats(report)?.metrics.map((metric, mIndex) => (
                    <Box key={mIndex} sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
                      <Typography variant="body2" sx={{ mr: 2 }}>
                        {metric.label}:
                      </Typography>
                      <Typography variant="body2" color="primary">
                        {metric.value}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
                <CardActions sx={{ p: 2, justifyContent: 'flex-end' }}>
                  <Button 
                    size="small" 
                    onClick={() => handleGenerateReport(report.type)}
                    startIcon={<ShoppingCartIcon />}
                    sx={{ mr: 2 }}
                    disabled={report.status !== 'completed'}
                  >
                    Generate Report
                  </Button>
                  <Tooltip title="Download report">
                    <IconButton 
                      onClick={() => handleExportReport(report.id)} 
                      color="primary" 
                      size="small"
                      disabled={report.status !== 'completed'}
                    >
                      <DownloadIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete report">
                    <IconButton 
                      onClick={() => handleDeleteReport(report.id)} 
                      color="error" 
                      size="small"
                      disabled={report.status !== 'completed'}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </CardActions>
                  </Card>
                </Grid>
              ))
            ) : (
              <Grid xs={12}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4 }}>
                  <ShoppingCartOutlinedIcon sx={{ fontSize: 60, color: 'grey.500', mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    No Reports Generated
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                    Generate your first report using the form below
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    sx={{ mb: 4 }}
                  >
                    Generate Report
                  </Button>
                </Box>
              </Grid>
            )}
            <Grid xs={12} md={4}>
              <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <CardMedia
                  component="img"
                  height="140"
                  image="/images/inventory-report.jpg"
                  alt="Inventory Report"
                  sx={{
                    objectFit: 'cover',
                    width: '100%'
                  }}
                />
                <CardContent>
                  <Typography gutterBottom variant="h5" component="div">
                    Inventory Report
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Track inventory levels and stock movements
                  </Typography>
                  {getReportStats({ type: 'inventory', data: { totalValue: 0, lowStockItems: 0, totalItems: 0 } }).metrics.map(metric => (
                    <Box key={metric.label} sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography variant="body2" sx={{ mr: 2 }}>
                        {metric.label}:
                      </Typography>
                      <Typography variant="body2" color="primary">
                        {metric.value}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
                <CardActions>
                  <Button 
                    size="small" 
                    onClick={() => handleGenerateReport('inventory')}
                    startIcon={<ShoppingCartIcon />}
                  >
                    Generate Report
                  </Button>
                </CardActions>
              </Card>
            </Grid>
            <Grid xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardMedia
                  component="img"
                  height="140"
                  image="/images/customer-report.jpg"
                  alt="Customer Report"
                />
                <CardContent>
                  <Typography gutterBottom variant="h5" component="div">
                    Customer Report
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Analyze customer behavior and preferences
                  </Typography>
                  {getReportStats({ type: 'orders', data: { totalOrders: 0, pendingOrders: 0, completedOrders: 0 } }).metrics.map(metric => (
                    <Box key={metric.label} sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography variant="body2" sx={{ mr: 2 }}>
                        {metric.label}:
                      </Typography>
                      <Typography variant="body2" color="primary">
                        {metric.value}
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
                <CardActions>
                  <Button 
                    size="small" 
                    onClick={() => handleGenerateReport('orders')}
                    startIcon={<BarChartIcon />}
                  >
                    Generate Report
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* Generated Reports Table */}
        <Box sx={{ mt: 4, p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Generated Reports History
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getReportStats({ type: report.type })?.icon}
                        <Typography variant="body2">
                          {report.type.replace(report.type.charAt(0), report.type.charAt(0).toUpperCase())}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {new Date(report.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={report.status}
                        color={report.status === 'completed' ? 'success' : 'error'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="View report">
                          <IconButton 
                            onClick={() => handleViewReport(report)}
                            color="primary"
                            size="small"
                            disabled={report.status !== 'completed'}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Download report">
                          <IconButton 
                            onClick={() => handleExportReport(report.id)}
                            color="primary"
                            size="small"
                            disabled={report.status !== 'completed'}
                          >
                            <DownloadIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Reports List Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Generated Reports
          </Typography>
          <Paper sx={{ p: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : reports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        No reports generated yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {getReportStats(report)?.icon}
                            <Typography sx={{ ml: 1 }}>
                              {report.type}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={report.status || 'pending'}
                            color={report.status === 'completed' ? 'success' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleViewReport(report)}
                            color="primary"
                            title="View Report"
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleExportReport(report.id)}
                            color="primary"
                            title="Export Report"
                          >
                            <DownloadIcon fontSize="small" />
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
      </Box>
    </MainLayout>
  );
};

export default Reports;
