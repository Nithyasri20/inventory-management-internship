import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Grid,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
  Container,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../Layout/MainLayout';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
  });
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:8080/api/users/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setUser(data);
      setFormData({
        name: data.username || '',
        email: data.email || '',
        role: data.role || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormData({
      name: user.username || '',
      email: user.email || '',
      role: user.role || ''
    });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`http://localhost:8080/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: formData.name,
          email: formData.email,
          role: formData.role
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
      setEditMode(false);
      // Update localStorage user data
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <MainLayout>
        <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Box sx={{ 
          pt: 8, 
          px: 2,
          pb: 4,
          width: '100%' 
        }}>
          <Container maxWidth="lg">
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          </Container>
        </Box>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Box sx={{ 
        pt: 8, 
        px: 2,
        pb: 4,
        width: '100%' 
      }}>
        <Container maxWidth="lg">
          <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
            Profile
          </Typography>
          {user && (
            <Card sx={{ 
              p: 4,
              bgcolor: 'background.paper',
              boxShadow: 2,
              borderRadius: 2,
              mb: 3 
            }}>
              <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      mb: 4
                    }}
                  >
                    <Avatar
                      sx={{
                        width: theme.spacing(12),
                        height: theme.spacing(12),
                        mb: 3
                      }}
                    >
                      {user.username ? user.username[0] : 'U'}
                    </Avatar>
                    <Typography variant="h5" component="div" gutterBottom>
                      {user.username || 'User'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {user.role || 'User'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={8}>
                  {editMode ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <TextField
                        fullWidth
                        label="Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        sx={{ mb: 2 }}
                        size="small"
                      />
                      <TextField
                        fullWidth
                        label="Email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        sx={{ mb: 2 }}
                        size="small"
                      />
                      <TextField
                        fullWidth
                        label="Role"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        sx={{ mb: 2 }}
                        size="small"
                        disabled
                      />
                      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button variant="contained" onClick={handleSave}>
                          Save
                        </Button>
                        <Button variant="outlined" onClick={handleCancel}>
                          Cancel
                        </Button>
                      </Box>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <Typography variant="h6">Profile Information</Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body1" color="text.secondary">
                          Name:
                        </Typography>
                        <Typography variant="body1">
                          {user.username || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body1" color="text.secondary">
                          Email:
                        </Typography>
                        <Typography variant="body1">
                          {user.email || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="body1" color="text.secondary">
                          Role:
                        </Typography>
                        <Typography variant="body1">
                          {user.role || 'N/A'}
                        </Typography>
                      </Box>
                      <Button 
                        variant="contained" 
                        color="primary" 
                        onClick={handleEdit}
                        sx={{ mt: 2 }}
                      >
                        Edit Profile
                      </Button>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Card>
          )}
        </Container>
      </Box>
    </MainLayout>
  );
};

export default Profile;
