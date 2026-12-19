import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import './App.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

function createPlacePopup(feature) {
  const [longitude, latitude] = feature.geometry.coordinates;
  const { name, description, japanese_name } = feature.properties;
  const content = document.createElement('div');
  content.className = 'place-popup';

  const title = document.createElement('h2');
  title.textContent = name || 'Unnamed place';
  content.append(title);

  if (japanese_name) {
    const japaneseTitle = document.createElement('h3');
    japaneseTitle.textContent = japanese_name;
    content.append(japaneseTitle);
  }

  if (description) {
    const details = document.createElement('p');
    details.textContent = description;
    content.append(details);
  }

  const directions = document.createElement('a');
  directions.href = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  directions.target = '_blank';
  directions.rel = 'noopener noreferrer';
  directions.textContent = 'Get Directions ➡️';
  content.append(directions);

  return new maplibregl.Popup({ offset: 12 })
    .setLngLat([longitude, latitude])
    .setDOMContent(content);
}

function addPlaceMarker(map, feature) {
  const { name, emoji } = feature.properties;
  const markerElement = document.createElement('button');
  markerElement.type = 'button';
  markerElement.className = emoji
    ? 'place-marker place-marker--emoji'
    : 'place-marker';
  markerElement.textContent = emoji || '';
  markerElement.setAttribute('aria-label', name || 'Unnamed place');
  markerElement.title = name || 'Unnamed place';

  new maplibregl.Marker({ element: markerElement, anchor: 'center' })
    .setLngLat(feature.geometry.coordinates)
    .setPopup(createPlacePopup(feature))
    .addTo(map);
}

export default function App() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) return undefined;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center: [134.225, 35.494],
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.on('load', () => {
      fetch('/places.geojson')
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
          }
          return response.json();
        })
        .then((places) => {
          places.features.forEach((feature) => {
            if (feature.geometry?.type === 'Point') {
              addPlaceMarker(map, feature);
            }
          });
        })
        .catch((error) => {
          console.error('Unable to load places from /places.geojson.', error);
        });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <main className="map-shell">
      <header className="map-heading">
        <h1>Tottori Map</h1>
        <p>Explore places shared on the map.</p>
      </header>
      <div ref={mapContainer} className="map-container" aria-label="Map of places" />
    </main>
  );
}
