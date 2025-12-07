import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';
import { WaterResource, FilterParams } from '../types';

export function useObjects(filters?: FilterParams) {
  const [objects, setObjects] = useState<WaterResource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchObjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.getObjects(filters);
      setObjects(response.items);
      setTotal(response.total);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка загрузки объектов');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchObjects();
  }, [fetchObjects]);

  return { objects, loading, error, total, refetch: fetchObjects };
}

