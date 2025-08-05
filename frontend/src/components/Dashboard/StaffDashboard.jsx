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
  Avatar,
  List,
  ListItem,
  Drawer,
  AppBar,
  Toolbar,
  CssBaseline,
  Menu,
  MenuItem,
  ListItemAvatar,
  ListItemButton,
  IconButton,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  Inventory2 as InventoryIcon,
  ShoppingCart as OrderIcon,
  Receipt as SalesIcon,
  Description as ReportsIcon,
  Settings,
  Notifications,
  Help,
  Menu as MenuIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import MainLayout from '../Layout/MainLayout';

const StaffDashboard = () => {
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <InventoryIcon sx={{ fontSize: 20 }} />,
      path: '/staff/dashboard'
    },
    {
      text: 'Profile',
      icon: <PersonIcon sx={{ fontSize: 20 }} />,
      path: '/profile'
    },
    {
      text: 'Logout',
      icon: <LogoutIcon sx={{ fontSize: 20 }} />,
      onClick: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      }
    }
  ];

  const dashboardItems = [
    {
      title: 'Inventory Management',
      icon: <InventoryIcon sx={{ fontSize: 40 }} />,
      description: 'Manage products and stock levels',
      path: '/staff/inventory',
    },
    {
      title: 'Order Processing',
      icon: <OrderIcon sx={{ fontSize: 40 }} />,
      description: 'Process customer orders',
      path: '/staff/orders',
    },
    {
      title: 'Sales',
      icon: <SalesIcon sx={{ fontSize: 40 }} />,
      description: 'View and manage sales',
      path: '/staff/sales',
    },
    {
      title: 'Reports',
      icon: <ReportsIcon sx={{ fontSize: 40 }} />,
      description: 'Generate inventory reports',
      path: '/staff/reports',
    },
    {
      title: 'Settings',
      icon: <Settings sx={{ fontSize: 40 }} />,
      description: 'Configure system settings',
      path: '/staff/settings',
    },
  ];

  return (
    <MainLayout>
      <Box sx={{ pt: 8, px: 2, pb: 4, width: '100%' }}>
        <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
          Staff Dashboard
        </Typography>
      </Box>
      <Grid container spacing={4}>
        {dashboardItems.map((item) => (
          <Grid xs={12} sm={6} md={4} lg={3} key={item.title}>
            <Card
              onClick={() => navigate(item.path)}
              sx={{
                height: '100%',
                minHeight: '250px',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  transition: 'transform 0.2s ease-in-out',
                },
              }}
            >
              <CardContent sx={{ flexGrow: 1, p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  {item.icon}
                  <Typography variant="h5" sx={{ ml: 3 }}>
                    {item.title}
                  </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" paragraph>
                  {item.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </MainLayout>
  );
};

export default StaffDashboard;
