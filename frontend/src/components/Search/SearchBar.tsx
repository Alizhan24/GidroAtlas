import { useState, useEffect } from 'react';
import { TextField, Autocomplete, Box } from '@mui/material';
import { apiClient } from '../../services/api';
import { WaterResource } from '../../types';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onObjectSelect: (object: WaterResource) => void;
}

export function SearchBar({ value, onChange, onObjectSelect }: SearchBarProps) {
  const [options, setOptions] = useState<WaterResource[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (value.length > 2) {
      setLoading(true);
      apiClient
        .getObjects({ page: 1, page_size: 50 })
        .then((response) => {
          const filtered = response.items.filter((obj) =>
            obj.name.toLowerCase().includes(value.toLowerCase())
          );
          setOptions(filtered);
        })
        .finally(() => setLoading(false));
    } else {
      setOptions([]);
    }
  }, [value]);

  return (
    <Box>
      <Autocomplete
        freeSolo
        options={options}
        getOptionLabel={(option) => (typeof option === 'string' ? option : option.name)}
        loading={loading}
        onInputChange={(_, newValue) => onChange(newValue)}
        onChange={(_, newValue) => {
          if (newValue && typeof newValue !== 'string') {
            onObjectSelect(newValue);
          }
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Поиск по названию"
            variant="outlined"
            fullWidth
          />
        )}
      />
    </Box>
  );
}

