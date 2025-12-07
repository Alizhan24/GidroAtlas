import { Marker, Popup } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { WaterResource } from '../../types';
import { conditionColors } from '../../utils/colors';

interface MapMarkerProps {
  object: WaterResource;
  onClick: () => void;
}

// Create custom icon based on condition
function createCustomIcon(condition: number): Icon {
  const color = conditionColors[condition] || '#808080';
  
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41">
        <path fill="${color}" stroke="#fff" stroke-width="2" d="M12.5 0C5.6 0 0 5.6 0 12.5c0 8.3 12.5 28.5 12.5 28.5S25 20.8 25 12.5C25 5.6 19.4 0 12.5 0z"/>
        <circle fill="#fff" cx="12.5" cy="12.5" r="6"/>
      </svg>
    `)}`,
    iconSize: [25, 41],
    iconAnchor: [12.5, 41],
    popupAnchor: [0, -41],
  });
}

export function MapMarker({ object, onClick }: MapMarkerProps) {
  const position: LatLngExpression = [object.latitude, object.longitude];
  const icon = createCustomIcon(object.technical_condition);

  return (
    <Marker position={position} icon={icon} eventHandlers={{ click: onClick }}>
      <Popup>
        <div>
          <strong>{object.name}</strong>
          <br />
          {object.region}
          <br />
          <small>Состояние: {object.technical_condition}</small>
        </div>
      </Popup>
    </Marker>
  );
}

