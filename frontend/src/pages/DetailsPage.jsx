import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Chip, Avatar, Divider, Skeleton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export default function DetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [row, setRow] = useState(null);

  useEffect(() => {
    fetch(`${API}/rows/${id}`).then(r => r.json()).then(setRow);
  }, [id]);

  const entries = row ? Object.entries(row).filter(([k]) => k !== 'id') : [];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>

      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'divider', px: 4, py: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ textTransform: 'none', color: 'text.secondary' }}
        >
          Back
        </Button>
        <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
          <InfoOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
        </Avatar>
        <Typography variant="h6" fontWeight={700}>Row Details</Typography>
        {row && <Chip label={`ID ${row.id}`} size="small" sx={{ ml: 1 }} />}
      </Box>

      <Box sx={{ maxWidth: 680, mx: 'auto', px: 3, py: 5 }}>

        <Box sx={{ bgcolor: 'white', border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>

          <Box sx={{ px: 3, py: 2.5, bgcolor: 'primary.main' }}>
            <Typography variant="subtitle1" fontWeight={600} color="white">
              {row ? `Record #${row.id}` : <Skeleton width={120} sx={{ bgcolor: 'primary.light' }} />}
            </Typography>
            <Typography variant="body2" sx={{ color: 'primary.contrastText', opacity: 0.8 }}>
              {entries.length} fields
            </Typography>
          </Box>

          {!row ? (
            <Box px={3} py={2}>
              {[...Array(6)].map((_, i) => <Skeleton key={i} height={48} sx={{ mb: 0.5 }} />)}
            </Box>
          ) : (
            entries.map(([key, val], i) => (
              <Box key={key}>
                <Box display="flex" justifyContent="space-between" alignItems="center" px={3} py={1.5}>
                  <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize', minWidth: 160 }}>
                    {key.replace(/_/g, ' ')}
                  </Typography>
                  <Typography variant="body2" fontWeight={500} textAlign="right" sx={{ wordBreak: 'break-word', maxWidth: '60%' }}>
                    {val === null || val === '' ? <span style={{ color: '#bbb' }}>—</span> : String(val)}
                  </Typography>
                </Box>
                {i < entries.length - 1 && <Divider />}
              </Box>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
}
