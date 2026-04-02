import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, InputAdornment, Chip, Stack, Avatar } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import TableChartIcon from '@mui/icons-material/TableChart';
import DataGrid from '../components/DataGrid';
import EditDialog from '../components/EditDialog';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export default function ListPage() {
  const { datasetId } = useParams();
  const navigate = useNavigate();

  const [colKeys, setColKeys]         = useState([]);
  const [datasetName, setDatasetName] = useState('');
  const [search, setSearch]           = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [editRow, setEditRow]         = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    fetch(`${API}/datasets`)
      .then(r => r.json())
      .then(datasets => {
        const d = datasets.find(d => d.id === parseInt(datasetId));
        if (d) setDatasetName(d.name);
      });

    // grab just one row to derive the column list
    fetch(`${API}/datasets/${datasetId}/rows?page=1&pageSize=1`)
      .then(r => r.json())
      .then(({ rows }) => {
        if (rows.length > 0)
          setColKeys(Object.keys(rows[0]).filter(k => k !== 'id'));
      });
  }, [datasetId]);

  const handleSearch = () => setActiveSearch(search);
  const handleReset  = () => { setSearch(''); setActiveSearch(''); };

  const handleSave = (updatedRow) => {
    const { id, ...data } = updatedRow;
    fetch(`${API}/rows/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(() => {
      if (gridRef.current?.api) {
        gridRef.current.api.refreshServerSide({ purge: true });
      }
    });
  };

  const columns = colKeys.map(key => ({ field: key, headerName: key }));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>

      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'divider', px: 4, py: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ textTransform: 'none', color: 'text.secondary', minWidth: 0 }}>
          Back
        </Button>
        <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
          <TableChartIcon sx={{ fontSize: 18, color: 'primary.main' }} />
        </Avatar>
        <Typography variant="h6" fontWeight={700}>{datasetName || 'Dataset'}</Typography>
      </Box>

      <Box sx={{ px: 4, py: 3 }}>

        <Box display="flex" gap={1.5} mb={2} alignItems="center" flexWrap="wrap">
          <TextField
            size="small"
            placeholder="Search all columns..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            slotProps={{
              input: {
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
              }
            }}
            sx={{ width: 320, bgcolor: 'white' }}
          />
          <Button variant="contained" onClick={handleSearch} sx={{ textTransform: 'none', borderRadius: 2 }}>Search</Button>
          <Button variant="outlined" onClick={handleReset} sx={{ textTransform: 'none', borderRadius: 2 }}>Reset</Button>

          {activeSearch && (
            <Stack direction="row" spacing={1} ml={1}>
              <Chip size="small" label={`Search: "${activeSearch}"`} color="primary" variant="outlined" onDelete={handleReset} />
            </Stack>
          )}
        </Box>

        <Box sx={{ bgcolor: 'white', borderRadius: 2, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          {columns.length > 0 && (
            <DataGrid
              ref={gridRef}
              datasetId={datasetId}
              search={activeSearch}
              columns={columns}
              onView={(id) => navigate(`/rows/${id}`)}
              onEdit={(row) => setEditRow(row)}
              onDelete={(id) => fetch(`${API}/rows/${id}`, { method: 'DELETE' }).then(() => {
                if (gridRef.current?.api) gridRef.current.api.refreshServerSide({ purge: true });
              })}
            />
          )}
        </Box>
      </Box>

      <EditDialog
        open={!!editRow}
        row={editRow}
        onClose={() => setEditRow(null)}
        onSave={handleSave}
      />
    </Box>
  );
}
