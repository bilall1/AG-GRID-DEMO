import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, Avatar
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';

export default function EditDialog({ open, row, onClose, onSave }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (row) {
      const { id, ...rest } = row;
      setFormData(rest);
    }
  }, [row]);

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave({ id: row.id, ...formData });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}>

      <Box sx={{ bgcolor: 'warning.main', px: 3, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'white', width: 36, height: 36 }}>
          <EditIcon sx={{ fontSize: 20, color: 'warning.main' }} />
        </Avatar>
        <Box>
          <Typography variant="h6" fontWeight={700} color="white">Edit Row</Typography>
          <Typography variant="caption" sx={{ color: 'warning.contrastText', opacity: 0.85 }}>
            ID: {row?.id}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
        <Box display="flex" flexDirection="column" gap={2}>
          {Object.entries(formData).map(([key, val]) => (
            <TextField
              key={key}
              label={key}
              size="small"
              fullWidth
              value={val ?? ''}
              onChange={e => handleChange(key, e.target.value)}
            />
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>Cancel</Button>
        <Button
          variant="contained"
          color="warning"
          onClick={handleSave}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 3 }}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}
