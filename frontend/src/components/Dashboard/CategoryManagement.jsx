import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
  Divider,
  useTheme,
  useMediaQuery,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import axios from 'axios';

// Create axios instance with default headers
const axiosInstance = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add JWT token
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentId: null,
  });
  const [error, setError] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axiosInstance.get('/categories');
      const allCategories = response.data;
      
      // Create a map of categories by id for easy lookup
      const categoryMap = new Map(allCategories.map(cat => [cat.id, cat]));
      
      // Get root categories (those with null parent)
      const rootCategories = allCategories.filter(cat => !cat.parentId);
      
      // Function to recursively build the category tree
      const buildCategoryTree = (categories) => {
        return categories.map(cat => {
          const subCategories = allCategories
            .filter(subCat => subCat.parentId === cat.id)
            .map(subCat => buildCategoryTree([subCat]))[0] || [];
          
          return {
            ...cat,
            subCategories
          };
        });
      };
      
      const organizedCategories = buildCategoryTree(rootCategories);
      setCategories(organizedCategories);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to fetch categories. Please try again.');
      setLoading(false);
    }
  };

  const handleOpenDialog = (category = null) => {
    if (category) {
      setFormData({
        name: category.name,
        description: category.description,
        parentId: category.parent ? category.parent.id : null,
      });
      setSelectedCategory(category);
    } else {
      setFormData({ name: '', description: '', parentId: null });
      setSelectedCategory(null);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCategory(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedCategory) {
        await axiosInstance.put(`/categories/${selectedCategory.id}`, formData);
      } else {
        await axiosInstance.post('/categories', formData);
      }
      handleCloseDialog();
      fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      setError(error.response?.data?.message || 'An error occurred while saving the category. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await axiosInstance.delete(`/categories/${id}`);
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        setError(error.response?.data?.message || 'An error occurred while deleting the category. Please try again.');
        alert('Error deleting category: ' + error.response?.data?.message || 'An error occurred while deleting the category. Please try again.');
      }
    }
  };

  const renderCategoryTree = (categories, level = 0) => {
    return categories.map((category) => (
      <React.Fragment key={category.id}>
        <ListItem
          sx={{
            pl: level * 2,
            py: 1,
            '&:hover': {
              bgcolor: theme.palette.action.hover,
            },
          }}
        >
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
                  {category.name}
                </Typography>
                {level > 0 && (
                  <Typography
                    variant="caption"
                    sx={{ ml: 1, color: 'text.secondary' }}
                  >
                    (Subcategory)
                  </Typography>
                )}
              </Box>
            }
            secondary={
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography variant="body2" color="text.secondary">
                  {category.description || 'No description'}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  {category.subCategories?.length > 0
                    ? `${category.subCategories.length} subcategories`
                    : 'No subcategories'}
                </Typography>
              </Box>
            }
          />
          <ListItemSecondaryAction>
            <Tooltip title="Edit">
              <IconButton
                edge="end"
                onClick={() => handleOpenDialog(category)}
                size="small"
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton
                edge="end"
                onClick={() => handleDelete(category.id)}
                size="small"
                color="error"
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </ListItemSecondaryAction>
        </ListItem>
        {category.subCategories && category.subCategories.length > 0 && (
          <List>
            {renderCategoryTree(category.subCategories, level + 1)}
          </List>
        )}
      </React.Fragment>
    ));
  };

  return (
    <Box sx={{ 
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      p: '2rem'
    }}>
      <Box sx={{ 
        width: '100%',
        maxWidth: '800px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        mt: 4
      }}>
        {error && (
          <Typography variant="body1" color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        <Typography variant="h4" component="h1" gutterBottom>
          Category Management
        </Typography>
        <Box sx={{ width: '100%', mb: 3 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ mb: 2 }}
          >
            Add New Category
          </Button>
          <Paper sx={{ width: '100%', p: 2 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : categories.length === 0 ? (
              <Typography variant="body1" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                No categories found
              </Typography>
            ) : (
              <List>
                {renderCategoryTree(categories)}
              </List>
            )}
          </Paper>
        </Box>
      </Box>
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedCategory ? 'Edit Category' : 'Add New Category'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Category Name"
              fullWidth
              value={formData.name}
              onChange={handleChange}
              required
            />
            <TextField
              margin="dense"
              name="description"
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
            />
            <TextField
              select
              margin="dense"
              name="parentId"
              label="Parent Category"
              fullWidth
              value={formData.parentId || ''}
              onChange={handleChange}
              disabled={!categories.length}
            >
              <MenuItem value="">None</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.name}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} startIcon={<CloseIcon />}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="primary">
              {selectedCategory ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default CategoryManagement;
