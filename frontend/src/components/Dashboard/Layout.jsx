import React, { useRef, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  ExitToApp as ExitToAppIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const drawerWidth = 240;

const Layout = ({ children, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userDashboardRef = useRef(null);

  useEffect(() => {
    // Reset activeTab when navigating to user dashboard
    if (location.pathname === '/user/dashboard' && userDashboardRef.current) {
      userDashboardRef.current.setActiveTab(0);
    }
  }, [location]);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { 
      text: 'Dashboard', 
      icon: <DashboardIcon />, 
      path: role?.toUpperCase() === 'STAFF' ? '/staff/dashboard' : role?.toUpperCase() === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard',
      onClick: () => {
        const dashboardPath = role?.toUpperCase() === 'STAFF' ? '/staff/dashboard' : role?.toUpperCase() === 'ADMIN' ? '/admin/dashboard' : '/user/dashboard';
        navigate(dashboardPath);
        if (userDashboardRef.current) {
          userDashboardRef.current.setActiveTab(0);
        }
      }
    },
    { text: 'Profile', icon: <PersonIcon />, path: '/profile', component: 'button', onClick: () => navigate('/profile') },
    ...(role?.toUpperCase() === 'ADMIN' ? [
      { text: 'Settings', icon: <SettingsIcon />, path: '/settings' }
    ] : []),
  ];

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Inventory Dashboard
        </Typography>
      </Toolbar>
      <List>
        {menuItems.map((item) => (
          <ListItem
            key={item.text}
            component={item.component}
            onClick={item.onClick}
            to={item.to}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
      <Box sx={{ mt: 'auto' }}>
        <ListItem onClick={handleLogout}>
          <ListItemIcon><ExitToAppIcon /></ListItemIcon>
          <ListItemText primary="Logout" sx={{ color: 'inherit' }} />
        </ListItem>
      </Box>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <DashboardIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            Inventory Dashboard
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        {React.cloneElement(children, { ref: userDashboardRef })}
      </Box>
    </Box>
  );
}

export default Layout;
