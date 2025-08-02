import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Container,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Cancel as CancelIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import axios from 'axios';

// Create axios instance with default headers
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': '' // Initialize empty auth header
  }
});

// Add a request interceptor to add the token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    console.log('Token found:', token.substring(0, 10) + '...'); // Log partial token for debugging
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.log('No token found in localStorage');
  }
  return config;
}, (error) => {
  console.error('Request error:', error);
  return Promise.reject(error);
});

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'USER',
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const roles = ['USER', 'STAFF', 'ADMIN'];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      console.log('Raw response:', response);
      console.log('Response data:', response.data);
      
      if (response.data && Array.isArray(response.data.content)) {
        // If the response is in paginated format
        setUsers(response.data.content);
      } else if (response.data && Array.isArray(response.data)) {
        // If the response is a direct array
        setUsers(response.data);
      } else {
        console.error('Invalid response format:', response.data);
        setError('Failed to fetch users. Please check server logs.');
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users. Please try again later.');
      setIsLoading(false);
    }
  };

  const handleOpen = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        role: user.role,
      });
    } else {
      setSelectedUser(null);
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'USER',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedUser(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    try {
      setError(null);
      setIsLoading(true);
      
      if (selectedUser) {
        // Update user
        console.log('Updating user with ID:', selectedUser.id);
        console.log('Form data:', formData);
        const response = await api.put(`/api/users/${selectedUser.id}`, {
          ...formData
        });
        console.log('Update response:', response);
      } else {
        // Create new user
        console.log('Creating new user with data:', formData);
        const response = await api.post('/api/users', {
          ...formData
        });
        console.log('Create response:', response);
      }
      handleClose();
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      // Handle specific error cases
      if (error.response?.status === 404) {
        setError('User not found. Please refresh the page.');
      } else if (error.response?.status === 401) {
        setError('Authentication required. Please log in again.');
      } else {
        setError('Failed to save user. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        setError(null); // Clear any previous error
        setIsLoading(true);
        console.log('Deleting user with ID:', userId);
        console.log('Full URL:', `/api/users/${userId}`);
        const response = await api.delete(`/api/users/${userId}`);
        console.log('Delete response:', response);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        console.error('Error details:', error.response?.data || error.message);
        
        // Handle specific error cases
        if (error.response?.status === 404) {
          setError('User not found. Please refresh the page.');
        } else {
          setError('Failed to delete user. Please try again later.');
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">User Management</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add New User
        </Button>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Box sx={{ p: 2, color: 'error.main' }}>
          <Typography variant="body1">{error}</Typography>
        </Box>
      ) : (
        <Paper sx={{ p: 2, width: '100%' }}>
          <TableContainer sx={{ width: '100%' }}>
            <Table sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ 
                    fontWeight: 'bold',
                    width: '25%' 
                  }}>Username</TableCell>
                  <TableCell sx={{ 
                    fontWeight: 'bold',
                    width: '40%' 
                  }}>Email</TableCell>
                  <TableCell sx={{ 
                    fontWeight: 'bold',
                    width: '20%' 
                  }}>Role</TableCell>
                  <TableCell sx={{ 
                    fontWeight: 'bold',
                    width: '15%' 
                  }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell sx={{ width: '25%' }}>{user.username}</TableCell>
                      <TableCell sx={{ width: '40%' }}>{user.email}</TableCell>
                      <TableCell sx={{ width: '20%' }}>{user.role}</TableCell>
                      <TableCell sx={{ width: '15%', display: 'flex', gap: 1 }}>
                        <IconButton onClick={() => handleOpen(user)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(user.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} sx={{ 
                      textAlign: 'center', 
                      width: '100%' 
                    }}>
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedUser ? 'Edit User' : 'Add New User'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
            />
            {!selectedUser && (
              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                margin="normal"
              />
            )}
            <FormControl fullWidth margin="normal">
              <InputLabel>Role</InputLabel>
              <Select
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Role"
              >
                {roles.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} startIcon={<CancelIcon />}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary" startIcon={<SaveIcon />}>
            {selectedUser ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;
