import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  TextField,
  Typography,
} from '@mui/material';
import { FilterParams, ResourceType, WaterType } from '../../types';

interface FilterPanelProps {
  filters: FilterParams;
  onChange: (filters: FilterParams) => void;
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const handleChange = (key: keyof FilterParams, value: any) => {
    onChange({ ...filters, [key]: value || undefined });
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Фильтры
      </Typography>

      <FormControl fullWidth margin="normal">
        <InputLabel>Область</InputLabel>
        <Select
          value={filters.region || ''}
          label="Область"
          onChange={(e) => handleChange('region', e.target.value)}
        >
          <MenuItem value="Алматинская область">Алматинская область</MenuItem>
          <MenuItem value="Карагандинская область">Карагандинская область</MenuItem>
          <MenuItem value="Туркестанская область">Туркестанская область</MenuItem>
          <MenuItem value="Восточно-Казахстанская область">Восточно-Казахстанская область</MenuItem>
          <MenuItem value="Мангистауская область">Мангистауская область</MenuItem>
        </Select>
      </FormControl>

      <FormControl fullWidth margin="normal">
        <InputLabel>Тип ресурса</InputLabel>
        <Select
          value={filters.resource_type || ''}
          label="Тип ресурса"
          onChange={(e) => handleChange('resource_type', e.target.value)}
        >
          <MenuItem value={ResourceType.LAKE}>{ResourceType.LAKE}</MenuItem>
          <MenuItem value={ResourceType.CANAL}>{ResourceType.CANAL}</MenuItem>
          <MenuItem value={ResourceType.RESERVOIR}>{ResourceType.RESERVOIR}</MenuItem>
        </Select>
      </FormControl>

      <FormControl fullWidth margin="normal">
        <InputLabel>Тип воды</InputLabel>
        <Select
          value={filters.water_type || ''}
          label="Тип воды"
          onChange={(e) => handleChange('water_type', e.target.value)}
        >
          <MenuItem value={WaterType.FRESH}>{WaterType.FRESH}</MenuItem>
          <MenuItem value={WaterType.SALT}>{WaterType.SALT}</MenuItem>
        </Select>
      </FormControl>

      <FormControlLabel
        control={
          <Checkbox
            checked={filters.fauna || false}
            onChange={(e) => handleChange('fauna', e.target.checked ? true : undefined)}
          />
        }
        label="Наличие фауны"
        sx={{ mt: 1 }}
      />

      <TextField
        fullWidth
        margin="normal"
        label="Дата паспорта от"
        type="date"
        value={filters.passport_date_from || ''}
        onChange={(e) => handleChange('passport_date_from', e.target.value)}
        InputLabelProps={{ shrink: true }}
      />

      <TextField
        fullWidth
        margin="normal"
        label="Дата паспорта до"
        type="date"
        value={filters.passport_date_to || ''}
        onChange={(e) => handleChange('passport_date_to', e.target.value)}
        InputLabelProps={{ shrink: true }}
      />

      <FormControl fullWidth margin="normal">
        <InputLabel>Категория состояния</InputLabel>
        <Select
          value={filters.technical_condition || ''}
          label="Категория состояния"
          onChange={(e) => handleChange('technical_condition', e.target.value ? Number(e.target.value) : undefined)}
        >
          <MenuItem value={1}>1 - Зеленый</MenuItem>
          <MenuItem value={2}>2 - Салатовый</MenuItem>
          <MenuItem value={3}>3 - Желтый</MenuItem>
          <MenuItem value={4}>4 - Оранжевый</MenuItem>
          <MenuItem value={5}>5 - Красный</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}

