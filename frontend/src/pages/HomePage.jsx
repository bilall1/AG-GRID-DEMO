import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardActionArea, CardContent,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, IconButton, Chip, Stack, Avatar, Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import TableChartIcon from '@mui/icons-material/TableChart';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import StorageIcon from '@mui/icons-material/Storage';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export default function HomePage() {
  const [datasets, setDatasets] = useState([]);
  const [open, setOpen]         = useState(false);
  const [name, setName]         = useState('');
  const [file, setFile]         = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/datasets`).then(r => r.json()).then(setDatasets);
  }, []);

  const handleCreate = () => {
    if (!name.trim() || !file) return;
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('file', file);
    fetch(`${API}/datasets/upload?name=${encodeURIComponent(name.trim())}`, { method: 'POST', body: formData })
      .then(r => r.json())
      .then(dataset => navigate(`/datasets/${dataset.id}`));
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    fetch(`${API}/datasets/${id}`, { method: 'DELETE' });
    setDatasets(prev => prev.filter(d => d.id !== id));
  };

  const handleClose = () => { setOpen(false); setName(''); setFile(null); };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>

      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'divider', px: 4, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
          <StorageIcon sx={{ fontSize: 18 }} />
        </Avatar>
        <Typography variant="h6" fontWeight={700} letterSpacing={-0.5}>DataGrid</Typography>
      </Box>

      <Box sx={{ maxWidth: 900, mx: 'auto', px: 3, py: 5 }}>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
          <Box>
            <Typography variant="h4" fontWeight={700} letterSpacing={-0.5}>Datasets</Typography>
            <Typography variant="body1" color="text.secondary" mt={0.5}>
              Upload a CSV file to explore, search, and filter your data.
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => setOpen(true)}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 3 }}
          >
            New Dataset
          </Button>
        </Box>

        <Box display="flex" gap={2} mb={4}>
          <Card sx={{ flex: 1, borderRadius: 2 }} elevation={0} variant="outlined">
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" color="text.secondary">Total Datasets</Typography>
              <Typography variant="h4" fontWeight={700}>{datasets.length}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ flex: 1, borderRadius: 2 }} elevation={0} variant="outlined">
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" color="text.secondary">Latest Upload</Typography>
              <Typography variant="h6" fontWeight={600} noWrap>
                {datasets[0]?.name ?? '—'}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {datasets.length === 0 ? (
          <Box
            sx={{ textAlign: 'center', py: 10, border: '2px dashed', borderColor: 'divider', borderRadius: 3, bgcolor: 'white' }}
          >
            <TableChartIcon sx={{ fontSize: 52, color: 'text.disabled', mb: 1.5 }} />
            <Typography variant="h6" color="text.secondary" fontWeight={500}>No datasets yet</Typography>
            <Typography variant="body2" color="text.disabled" mb={3}>Upload a CSV file to get started</Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)} sx={{ textTransform: 'none', borderRadius: 2 }}>
              New Dataset
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 2 }}>
            {datasets.map(d => (
              <Card key={d.id} variant="outlined" sx={{ borderRadius: 2, bgcolor: 'white', position: 'relative', '&:hover': { borderColor: 'primary.main', boxShadow: 2 }, transition: 'all 0.15s' }}>
                <CardActionArea onClick={() => navigate(`/datasets/${d.id}`)} sx={{ p: 2.5 }}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
                    <Avatar sx={{ bgcolor: 'primary.light', width: 38, height: 38 }}>
                      <TableChartIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={600} noWrap>{d.name}</Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Chip
                      label={new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: 11 }}
                    />
                  </Stack>
                </CardActionArea>
                <IconButton
                  size="small"
                  color="error"
                  onClick={(e) => handleDelete(e, d.id)}
                  sx={{ position: 'absolute', top: 8, right: 8 }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Card>
            ))}
          </Box>
        )}
      </Box>

      {/* Create Dataset Dialog */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}>

        <Box sx={{ bgcolor: 'primary.main', px: 3, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: 'white', width: 36, height: 36 }}>
            <TableChartIcon sx={{ fontSize: 20, color: 'primary.main' }} />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700} color="white">New Dataset</Typography>
            <Typography variant="caption" sx={{ color: 'primary.contrastText', opacity: 0.8 }}>
              Upload a CSV file to create a new dataset
            </Typography>
          </Box>
        </Box>

        <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>

          {/* Step 1 */}
          <Box display="flex" gap={1.5} alignItems="flex-start" mb={3}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28, fontSize: 13, fontWeight: 700, mt: 0.5 }}>1</Avatar>
            <Box flex={1}>
              <Typography variant="body2" fontWeight={600} mb={0.5}>Dataset Name</Typography>
              <TextField
                autoFocus
                fullWidth
                size="small"
                placeholder="e.g. Electric Cars 2024"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && file && handleCreate()}
              />
            </Box>
          </Box>

          {/* Step 2 */}
          <Box display="flex" gap={1.5} alignItems="flex-start">
            <Avatar sx={{ bgcolor: file ? 'success.main' : 'primary.main', width: 28, height: 28, fontSize: 13, fontWeight: 700, mt: 0.5 }}>2</Avatar>
            <Box flex={1}>
              <Typography variant="body2" fontWeight={600} mb={0.5}>Attach CSV File</Typography>
              <Box
                component="label"
                sx={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  border: '2px dashed', borderColor: file ? 'success.main' : 'divider',
                  borderRadius: 2, py: 3, px: 2, cursor: 'pointer', bgcolor: file ? 'success.50' : '#fafafa',
                  transition: 'all 0.15s',
                  '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.50' }
                }}
              >
                <UploadFileIcon sx={{ fontSize: 32, color: file ? 'success.main' : 'text.disabled', mb: 1 }} />
                {file ? (
                  <>
                    <Typography variant="body2" fontWeight={600} color="success.main">{file.name}</Typography>
                    <Typography variant="caption" color="text.secondary">Click to change file</Typography>
                  </>
                ) : (
                  <>
                    <Typography variant="body2" fontWeight={500}>Click to browse</Typography>
                    <Typography variant="caption" color="text.secondary">Supports .csv files</Typography>
                  </>
                )}
                <input type="file" accept=".csv" hidden onChange={e => setFile(e.target.files[0])} />
              </Box>
            </Box>
          </Box>

        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2.5, gap: 1 }}>
          <Button onClick={handleClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!name.trim() || !file}
            onClick={handleCreate}
            startIcon={<AddIcon />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 3 }}
          >
            Create Dataset
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
