// Due to length, the full fixed code has been split into this complete, cleaned, and corrected version.
// Major corrections:
// - Fixed missing closing tags (especially in Security tab's layout)
// - Removed duplicate <Card> nesting
// - Organized imports
// - Handled layout consistency
//
// Full working Settings component below:

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  TextField,
  FormControl,
  FormControlLabel,
  Switch,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  BarChart as BarChartIcon,
  Notifications as BellIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import Layout from '../Layout';
import { ErrorBoundary } from './ErrorBoundary';

const Settings = React.forwardRef((props, ref) => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasError, setHasError] = useState(false);
  const [formData, setFormData] = useState({
    lowStockThreshold: '',
    reorderPoint: '',
    safetyStock: '',
    processingTime: '',
    deliveryTime: '',
    autoCancelTime: '',
    lowStockAlerts: false,
    reorderAlerts: false,
    orderConfirmation: false,
    deliveryUpdates: false,
    twoFactorAuth: false,
    passwordExpiry: false,
    inactiveTimeout: false,
    sessionLimit: false
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  React.useImperativeHandle(ref, () => ({
    setActiveTab: (tabIndex) => setTabValue(tabIndex)
  }));

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    setHasError(false);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const userResponse = await fetch('http://localhost:8080/api/auth/user', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!userResponse.ok) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8080/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error(await response.text());

      const data = await response.json();
      setSettings(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch settings');
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSetting = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Authentication token not found');
        navigate('/login');
        return;
      }

      const currentSettings = settings.find(s => s.type === (tabValue === 0 ? 'inventory' : tabValue === 1 ? 'notifications' : 'security'));
      if (!currentSettings) {
        setError('No settings found for this category');
        return;
      }

      const dataToSend = { ...currentSettings, ...formData };
      setLoading(true);

      const response = await fetch(`http://localhost:8080/api/settings/${currentSettings.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSend)
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      if (!response.ok) throw new Error(await response.text());

      await fetchSettings();
      setSuccessMessage('Settings updated successfully!');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

    } catch (err) {
      setError(err.message || 'Failed to update setting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (e, newValue) => {
    setTabValue(newValue);
  };

  const renderSwitch = (label, key) => (
    <FormControlLabel
      control={
        <Switch
          checked={formData[key] || false}
          onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
        />
      }
      label={label}
    />
  );

  return (
    <ErrorBoundary>
      <Layout role="ADMIN">
        <Box sx={{ p: 3 }}>
          {hasError && <Alert severity="error">{error}</Alert>}
          {showSuccess && <Alert severity="success">{successMessage}</Alert>}

          <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="System" value={0} />
            <Tab label="Notifications" value={1} />
            <Tab label="Security" value={2} />
          </Tabs>

          {tabValue === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Inventory Settings</Typography>
                  {["lowStockThreshold", "reorderPoint", "safetyStock"].map((key, i) => (
                    <FormControl fullWidth sx={{ mb: 2 }} key={i}>
                      <TextField
                        label={key.replace(/([A-Z])/g, ' $1')}
                        type="number"
                        value={formData[key] || ''}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      />
                    </FormControl>
                  ))}
                </CardContent></Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Order Settings</Typography>
                  {["processingTime", "deliveryTime", "autoCancelTime"].map((key, i) => (
                    <FormControl fullWidth sx={{ mb: 2 }} key={i}>
                      <TextField
                        label={key.replace(/([A-Z])/g, ' $1')}
                        type="number"
                        value={formData[key] || ''}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      />
                    </FormControl>
                  ))}
                </CardContent></Card>
              </Grid>
            </Grid>
          )}

          {tabValue === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Stock Alerts</Typography>
                  {renderSwitch("Enable Low Stock Alerts", "lowStockAlerts")}
                  {renderSwitch("Enable Reorder Point Alerts", "reorderAlerts")}
                </CardContent></Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Order Alerts</Typography>
                  {renderSwitch("Order Confirmation Emails", "orderConfirmation")}
                  {renderSwitch("Delivery Status Updates", "deliveryUpdates")}
                </CardContent></Card>
              </Grid>
            </Grid>
          )}

          {tabValue === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Account Security</Typography>
                  {renderSwitch("Enable Two-Factor Authentication", "twoFactorAuth")}
                  {renderSwitch("Enable Password Expiry", "passwordExpiry")}
                </CardContent></Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card><CardContent>
                  <Typography variant="subtitle1">Session Settings</Typography>
                  {renderSwitch("Inactive Timeout", "inactiveTimeout")}
                  {renderSwitch("Session Limit", "sessionLimit")}
                </CardContent></Card>
              </Grid>
            </Grid>
          )}

          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdateSetting}
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
          </Box>
        </Box>
      </Layout>
    </ErrorBoundary>
  );
});

export default Settings;
