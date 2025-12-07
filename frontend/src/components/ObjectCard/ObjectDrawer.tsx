import {
  Drawer,
  Box,
  Typography,
  Chip,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Paper,
} from '@mui/material';
import { WaterResource } from '../../types';
import { conditionColors } from '../../utils/colors';
import { apiClient } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect } from 'react';

interface ObjectDrawerProps {
  open: boolean;
  onClose: () => void;
  object: WaterResource | null;
}

export function ObjectDrawer({ open, onClose, object }: ObjectDrawerProps) {
  const { isExpert } = useAuth();
  const [passportDialogOpen, setPassportDialogOpen] = useState(false);
  const [passportUrl, setPassportUrl] = useState<string | null>(null);
  const [passportWidth, setPassportWidth] = useState(800);
  const [isResizing, setIsResizing] = useState(false);
  const [inspectionPlanDialogOpen, setInspectionPlanDialogOpen] = useState(false);
  const [inspectionPlan, setInspectionPlan] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const handleOpenPassport = async () => {
    if (!object) return;
    
    try {
      const response = await apiClient.getPassport(object.id);
      if (response.available && response.pdf_url) {
        setPassportUrl(response.pdf_url);
        setPassportDialogOpen(true);
      } else {
        setPassportUrl(null);
        setPassportDialogOpen(true);
      }
    } catch (error) {
      console.error('Error loading passport:', error);
      setPassportUrl(null);
      setPassportDialogOpen(true);
    }
  };

  const handleGenerateInspectionPlan = async () => {
    if (!object) return;
    
    setPlanLoading(true);
    setPlanError(null);
    setInspectionPlanDialogOpen(true);
    
    try {
      const response = await apiClient.getInspectionPlan(object.id);
      setInspectionPlan(response.plan);
    } catch (error: any) {
      console.error('Error generating inspection plan:', error);
      setPlanError(error.response?.data?.detail || 'Ошибка генерации плана обследования');
    } finally {
      setPlanLoading(false);
    }
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    if (!isResizing) return;

    let startX = passportWidth;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = e.clientX;
      if (newWidth >= 400 && newWidth <= 1400) {
        setPassportWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  if (!object) return null;

  const conditionColor = conditionColors[object.technical_condition] || '#808080';

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: 400, p: 3 }}>
          <Typography variant="h5" gutterBottom>
            {object.name}
          </Typography>
          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" color="text.secondary" gutterBottom>
            Область
          </Typography>
          <Typography variant="body1" gutterBottom>
            {object.region}
          </Typography>

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Тип водного ресурса
          </Typography>
          <Typography variant="body1" gutterBottom>
            {object.resource_type}
          </Typography>

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Тип воды
          </Typography>
          <Typography variant="body1" gutterBottom>
            {object.water_type}
          </Typography>

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Наличие фауны
          </Typography>
          <Typography variant="body1" gutterBottom>
            {object.fauna ? 'Да' : 'Нет'}
          </Typography>

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Дата паспорта
          </Typography>
          <Typography variant="body1" gutterBottom>
            {object.passport_date
              ? new Date(object.passport_date).toLocaleDateString('ru-RU')
              : 'Не указана'}
          </Typography>

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Техническое состояние
          </Typography>
          <Chip
            label={`Категория ${object.technical_condition}`}
            sx={{
              bgcolor: conditionColor,
              color: 'white',
              fontWeight: 'bold',
            }}
          />

          <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
            Координаты
          </Typography>
          <Typography variant="body1" gutterBottom>
            Широта: {object.latitude.toFixed(4)}
            <br />
            Долгота: {object.longitude.toFixed(4)}
          </Typography>

          {object.priority_score !== undefined && (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
                Приоритет обследования
              </Typography>
              <Typography variant="body1" gutterBottom>
                {object.priority_level} (балл: {object.priority_score.toFixed(2)})
              </Typography>
            </>
          )}

          {object.risk_probability !== undefined && object.risk_probability !== null && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Анализ рисков
              </Typography>
              <Chip
                label={`Вероятность необходимости обследования: ${(object.risk_probability * 100).toFixed(0)}%`}
                sx={{
                  bgcolor: object.risk_probability > 0.7 ? '#ef4444' : 
                           object.risk_probability > 0.4 ? '#f97316' : '#22c55e',
                  color: 'white',
                  fontWeight: 'bold',
                  mb: 1,
                }}
              />
              {object.risk_analysis && (
                <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic', color: 'text.secondary' }}>
                  {object.risk_analysis}
                </Typography>
              )}
            </>
          )}

          <Button
            variant="contained"
            fullWidth
            sx={{ mt: 3 }}
            onClick={handleOpenPassport}
          >
            Открыть паспорт
          </Button>

          {isExpert && (
            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 2 }}
              onClick={handleGenerateInspectionPlan}
            >
              Сгенерировать план обследования
            </Button>
          )}
        </Box>
      </Drawer>

      <Dialog 
        open={passportDialogOpen} 
        onClose={() => setPassportDialogOpen(false)}
        maxWidth={false}
        PaperProps={{
          sx: {
            width: `${passportWidth}px`,
            maxWidth: '90vw',
            position: 'relative',
          }
        }}
      >
        <DialogTitle>Паспорт объекта</DialogTitle>
        <Box
          onMouseDown={handleResizeStart}
          sx={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: '8px',
            cursor: 'ew-resize',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.1)',
            },
            zIndex: 1,
          }}
        />
        <DialogContent>
          {passportUrl ? (
            <iframe
              src={passportUrl}
              style={{ width: '100%', height: '600px', border: 'none' }}
              title="Passport PDF"
            />
          ) : (
            <Typography>Паспорт объекта недоступен</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPassportDialogOpen(false)}>Закрыть</Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={inspectionPlanDialogOpen} 
        onClose={() => {
          setInspectionPlanDialogOpen(false);
          setInspectionPlan(null);
          setPlanError(null);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>План обследования: {object?.name}</DialogTitle>
        <DialogContent>
          {planLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
              <Typography sx={{ ml: 2 }}>Генерация плана обследования...</Typography>
            </Box>
          ) : planError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {planError}
            </Alert>
          ) : inspectionPlan ? (
            <Paper sx={{ p: 2, mt: 2, backgroundColor: '#f5f5f5' }}>
              <Typography
                component="pre"
                sx={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                }}
              >
                {inspectionPlan}
              </Typography>
            </Paper>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => {
              setInspectionPlanDialogOpen(false);
              setInspectionPlan(null);
              setPlanError(null);
            }}
          >
            Закрыть
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

