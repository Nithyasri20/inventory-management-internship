import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  useTheme,
  useMediaQuery,
  Divider,
  Link,
} from '@mui/material';
import {
  People as UsersIcon,
  Store as ProductsIcon,
  Category as CategoriesIcon,
  Inventory2 as InventoryIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import "../dashboard/Dashboard.css";
import UserManagement from './UserManagement';
import CategoryManagement from './CategoryManagement';
import InventoryOverview from './InventoryOverview';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminDashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardItems = [
    {
      title: 'User Management',
      icon: <UsersIcon sx={{ fontSize: 40 }} />,
      description: 'Manage staff and user accounts',
      path: '/admin/users',
    },
    {
      title: 'Product Management',
      icon: <ProductsIcon sx={{ fontSize: 40 }} />,
      description: 'Manage inventory products',
      path: '/admin/products',
    },
    {
      title: 'Category Management',
      icon: <CategoriesIcon sx={{ fontSize: 40 }} />,
      description: 'Manage product categories',
      path: '/admin/categories',
    },
    {
      title: 'Inventory Overview',
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      description: 'View and manage inventory levels',
      path: '/admin/inventory',
    },
    {
      title: 'Analytics',
      icon: <AnalyticsIcon sx={{ fontSize: 40 }} />,
      description: 'View business analytics',
      path: '/admin/analytics',
    },
    {
      title: 'System Settings',
      icon: <SettingsIcon sx={{ fontSize: 40 }} />,
      description: 'Configure system settings',
      path: '/admin/settings',
    },
    {
      title: 'Security',
      icon: <SecurityIcon sx={{ fontSize: 40 }} />,
      description: 'Manage security settings',
      path: '/admin/security',
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {location.pathname === '/admin/categories' ? (
        <CategoryManagement />
      ) : location.pathname === '/admin/inventory' ? (
        <InventoryOverview />
      ) : (
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Admin Dashboard
          </Typography>
          <Grid container spacing={3}>
            {dashboardItems.map((item, index) => (
              <Grid key={index} xs={12} sm={6} md={4} lg={3}>
                <Card className="dashboard-card">
                  <CardContent sx={{ flexGrow: 1, p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {item.icon}
                      <Typography variant="h6" sx={{ ml: 2 }}>
                        {item.title}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {item.description}
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      sx={{ mt: 2 }}
                      onClick={() => navigate(item.path)}
                    >
                      {item.title}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
      {window.location.pathname === '/admin/users' && <UserManagement />}
    </Box>
  );
};

export default AdminDashboard;
