import { useState } from 'react';
import { MainLayout } from '../components/Layout/MainLayout';
import { MapContainer } from '../components/Map/MapContainer';
import { FilterPanel } from '../components/Filters/FilterPanel';
import { PriorityTable } from '../components/PriorityTable/PriorityTable';
import { ObjectDrawer } from '../components/ObjectCard/ObjectDrawer';
import { SearchBar } from '../components/Search/SearchBar';
import { useAuth } from '../hooks/useAuth';
import { WaterResource, FilterParams } from '../types';
import { Box, Grid, Paper } from '@mui/material';

export function HomePage() {
  const { isExpert } = useAuth();
  const [selectedObject, setSelectedObject] = useState<WaterResource | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<FilterParams>({});
  const [searchQuery, setSearchQuery] = useState('');

  const handleObjectClick = (object: WaterResource) => {
    setSelectedObject(object);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedObject(null);
  };

  return (
    <MainLayout>
      <Grid container spacing={2} sx={{ height: '100%', p: 2 }}>
        {/* Sidebar with filters */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: '100%', overflow: 'auto' }}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onObjectSelect={handleObjectClick}
            />
            <FilterPanel
              filters={filters}
              onChange={setFilters}
            />
          </Paper>
        </Grid>

        {/* Main content area */}
        <Grid item xs={12} md={9}>
          <Grid container spacing={2} sx={{ height: '100%' }}>
            {/* Map */}
            <Grid item xs={12} md={isExpert ? 6 : 12}>
              <Paper sx={{ height: '600px', overflow: 'hidden' }}>
                <MapContainer
                  filters={filters}
                  searchQuery={searchQuery}
                  onObjectClick={handleObjectClick}
                />
              </Paper>
            </Grid>

            {/* Priority Table (expert only) */}
            {isExpert && (
              <Grid item xs={12} md={6}>
                <Paper sx={{ height: '600px', overflow: 'auto' }}>
                  <PriorityTable
                    filters={filters}
                    onObjectClick={handleObjectClick}
                  />
                </Paper>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>

      {/* Object Drawer */}
      <ObjectDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        object={selectedObject}
      />
    </MainLayout>
  );
}

