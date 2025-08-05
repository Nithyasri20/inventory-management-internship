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
  MenuItem,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import '../sections/DashboardSection.css';

const YogaClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [action, setAction] = useState('add');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    trainer: '',
    date: '',
    time: '',
    sessionType: 'ONLINE',
    capacity: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8080/api/classes', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      setClasses(data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = action === 'add' 
        ? 'http://localhost:8080/api/classes' 
        : `http://localhost:8080/api/classes/${selectedClass.id}`;
      const method = action === 'add' ? 'POST' : 'PUT';

      await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });

      fetchClasses();
      setOpenDialog(false);
      setFormData({
        title: '',
        description: '',
        trainer: '',
        date: '',
        time: '',
        sessionType: 'ONLINE',
        capacity: '',
      });
    } catch (error) {
      console.error('Error saving class:', error);
    }
  };

  const handleDeleteClass = async (classId) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        await fetch(`http://localhost:8080/api/classes/${classId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        fetchClasses();
      } catch (error) {
        console.error('Error deleting class:', error);
      }
    }
  };

  const getSessionTypeBadge = (type) => {
    return type === 'ONLINE' ? 'status-completed' : 'status-processing';
  };

  return (
    <Box className="dashboard-section">
      <div className="dashboard-section-header">
        <Typography className="dashboard-section-title">
          Yoga Class Management
        </Typography>
        <Button
          className="section-button"
          onClick={() => {
            setAction('add');
            setOpenDialog(true);
          }}
        >
          New Class
        </Button>
      </div>

      <div className="section-content">
        <TableContainer component={Paper}>
          <Table className="section-table">
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Trainer</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Capacity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classes.map((classItem) => (
                <TableRow key={classItem.id}>
                  <TableCell>{classItem.title}</TableCell>
                  <TableCell>{classItem.trainer.name}</TableCell>
                  <TableCell>
                    {new Date(classItem.date).toLocaleDateString()} {classItem.time}
                  </TableCell>
                  <TableCell>
                    <span className={`status-badge ${getSessionTypeBadge(classItem.sessionType)}`}>
                      {classItem.sessionType}
                    </span>
                  </TableCell>
                  <TableCell>
                    {classItem.capacity} / {classItem.maxCapacity}
                  </TableCell>
                  <TableCell>
                    {classItem.status}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => {
                        setAction('edit');
                        setSelectedClass(classItem);
                        setFormData({
                          title: classItem.title,
                          description: classItem.description,
                          trainer: classItem.trainer.id,
                          date: classItem.date,
                          time: classItem.time,
                          sessionType: classItem.sessionType,
                          capacity: classItem.capacity,
                        });
                        setOpenDialog(true);
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteClass(classItem.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {action === 'add' ? 'New Class' : 'Edit Class'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              label="Title"
              fullWidth
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Trainer ID"
              fullWidth
              required
              value={formData.trainer}
              onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Date"
              type="date"
              fullWidth
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Time"
              type="time"
              fullWidth
              required
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Session Type</InputLabel>
              <Select
                value={formData.sessionType}
                onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
              >
                <MenuItem value="ONLINE">Online (Zoom)</MenuItem>
                <MenuItem value="IN_PERSON">In-person</MenuItem>
              </Select>
            </FormControl>
            <TextField
              margin="dense"
              label="Capacity"
              type="number"
              fullWidth
              required
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              sx={{ mb: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default YogaClassManagement;
