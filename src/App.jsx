import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import './App.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);



function createPlacePopup(feature) {
  const [longitude, latitude] = feature.geometry.coordinates;
  const { name, description, japanese_name, notes, notes_label, image } =
    feature.properties;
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

  if (notes) {
    const note = document.createElement('p');
    note.className = 'place-popup__notes';

    if (/^https?:\/\//i.test(notes)) {
      const noteLink = document.createElement('a');
      noteLink.href = notes;
      noteLink.target = '_blank';
      noteLink.rel = 'noopener noreferrer';
      noteLink.textContent = notes_label || 'View note';
      note.append(noteLink);
    } else {
      const label = document.createElement('strong');
      label.textContent = `${notes_label || 'Note'}: `;
      note.append(label);
      note.append(document.createTextNode(notes));
    }

    content.append(note);
  }

  if (image) {
    const img = document.createElement('img');
    img.src = image;
    img.alt = name || 'Unnamed place';
    content.append(img);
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


  return new maplibregl.Marker({ element: markerElement, anchor: 'center' })
    .setLngLat(feature.geometry.coordinates)
    .setPopup(createPlacePopup(feature))
    .addTo(map);
}

export default function App() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const selectedDayRef = useRef('all');

  function applyDayFilter(day) {
    selectedDayRef.current = day;

    markersRef.current.forEach(({ day: placeDay, marker }) => {
      marker.getElement().style.display =
        day === 'all' || String(placeDay) === day ? '' : 'none';
    });

    if (day === 'all') return;

    const firstPlace = markersRef.current.find(
      ({ day: placeDay }) => String(placeDay) === day,
    );

    if (firstPlace) {
      const { lng, lat } = firstPlace.marker.getLngLat();
      mapRef.current?.easeTo({
        center: [lng, lat],
        zoom: 14,
        duration: 800,
      });
    }
  }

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
          markersRef.current = places.features
            .filter((feature) => feature.geometry?.type === 'Point')
            .map((feature) => ({
              day: feature.properties.day,
              marker: addPlaceMarker(map, feature),
            }));

          applyDayFilter(selectedDayRef.current);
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
        <p>Gotta go explore!</p>
        <label className="day-filter">
          <span>Show places for </span>
          <select
            defaultValue="all"
            aria-label="Filter places by trip day"
            onChange={(event) => applyDayFilter(event.target.value)}
          >
            <option value="all">All days</option>
            <option value="1">Day 1</option>
            <option value="2">Day 2</option>
            <option value="3">Day 3</option>
            <option value="4">Day 4</option>
            <option value="5">Day 5</option>
          </select>
        </label>

      </header>
      <div ref={mapContainer} className="map-container" aria-label="Map of places" />
    </main>
  );
}
