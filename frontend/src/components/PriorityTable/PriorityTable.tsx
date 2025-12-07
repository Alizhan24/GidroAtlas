import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
  CircularProgress,
  Box,
  IconButton,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { apiClient } from '../../services/api';
import { WaterResource, FilterParams } from '../../types';
import { priorityColors } from '../../utils/colors';

interface PriorityTableProps {
  filters?: FilterParams;
  onObjectClick: (object: WaterResource) => void;
}

export function PriorityTable({ filters, onObjectClick }: PriorityTableProps) {
  const [objects, setObjects] = useState<WaterResource[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiClient
      .getPriorityList(filters)
      .then((data) => {
        setObjects(data);
      })
      .catch((error) => {
        console.error('Error loading priority list:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [filters]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <TableContainer>
      <Typography variant="h6" sx={{ p: 2 }}>
        Таблица приоритизации
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Название</TableCell>
            <TableCell>Область</TableCell>
            <TableCell>Тип</TableCell>
            <TableCell>Состояние</TableCell>
            <TableCell>Приоритет</TableCell>
            <TableCell>Вероятность риска</TableCell>
            <TableCell>Дата паспорта</TableCell>
            <TableCell align="center" width="80">Действия</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {objects.map((object) => (
            <TableRow
              key={object.id}
              hover
              sx={{ cursor: 'default' }}
            >
              <TableCell>{object.name}</TableCell>
              <TableCell>{object.region}</TableCell>
              <TableCell>{object.resource_type}</TableCell>
              <TableCell>{object.technical_condition}</TableCell>
              <TableCell>
                {object.priority_level && (
                  <Chip
                    label={object.priority_level}
                    size="small"
                    sx={{
                      bgcolor: priorityColors[object.priority_level] || '#808080',
                      color: 'white',
                    }}
                  />
                )}
              </TableCell>
              <TableCell>
                {object.risk_probability !== undefined && object.risk_probability !== null ? (
                  <Chip
                    label={`${(object.risk_probability * 100).toFixed(0)}%`}
                    size="small"
                    sx={{
                      bgcolor: object.risk_probability > 0.7 ? '#ef4444' : 
                               object.risk_probability > 0.4 ? '#f97316' : '#22c55e',
                      color: 'white',
                    }}
                  />
                ) : (
                  <Typography variant="body2" color="text.secondary">-</Typography>
                )}
              </TableCell>
              <TableCell>
                {object.passport_date
                  ? new Date(object.passport_date).toLocaleDateString('ru-RU')
                  : 'Нет'}
              </TableCell>
              <TableCell align="center">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onObjectClick(object);
                  }}
                  title="Просмотреть детали"
                  sx={{ 
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    }
                  }}
                >
                  <Visibility fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

