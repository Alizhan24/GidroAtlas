import { useEffect } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMap } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import { MapMarker } from './MapMarker';
import { useObjects } from '../../hooks/useObjects';
import { FilterParams, WaterResource } from '../../types';
import 'leaflet/dist/leaflet.css';

interface MapContainerProps {
  filters?: FilterParams;
  searchQuery?: string;
  onObjectClick: (object: WaterResource) => void;
}

// Component to handle map updates
function MapUpdater({ 
  center, 
  zoom 
}: { 
  center: LatLngExpression; 
  zoom: number;
}) {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  
  return null;
}

// Component to handle search and fly to object
function SearchUpdater({ 
  searchQuery,
  objects
}: { 
  searchQuery?: string;
  objects: WaterResource[];
}) {
  const map = useMap();
  
  useEffect(() => {
    if (searchQuery && searchQuery.length > 2 && objects.length > 0) {
      const found = objects.find((obj) =>
        obj.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (found) {
        map.flyTo([found.latitude, found.longitude], 10);
      }
    }
  }, [searchQuery, objects, map]);
  
  return null;
}

export function MapContainer({ filters, searchQuery, onObjectClick }: MapContainerProps) {
  const { objects } = useObjects(filters);

  // Kazakhstan center coordinates
  const center: LatLngExpression = [48.0, 66.0];
  const zoom = 6;

  // Filter objects by search query
  const filteredObjects = searchQuery
    ? objects.filter((obj) =>
        obj.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : objects;

  return (
    <LeafletMapContainer
      center={center}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapUpdater center={center} zoom={zoom} />
      <SearchUpdater 
        searchQuery={searchQuery}
        objects={objects}
      />
      {filteredObjects.map((object) => (
        <MapMarker
          key={object.id}
          object={object}
          onClick={() => onObjectClick(object)}
        />
      ))}
    </LeafletMapContainer>
  );
}

