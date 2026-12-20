# Tottori Map

A minimal interactive map template built with React, Vite, MapLibre GL, and GeoJSON.

## Getting started

```sh
npm install
npm run dev
```

## Adding places

Edit `public/places.geojson`. Each place is a GeoJSON `Point` with coordinates in
`[longitude, latitude]` order and `name` and `description` properties. Add an
optional `emoji` property to display an emoji marker instead of the default yellow
dot:

```json
{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [134.225, 35.494]
  },
  "properties": {
    "name": "Place name",
    "description": "A short description of the place.",
    "emoji": "📍"
  }
}
```

The map reads this file automatically and opens a popup when a marker is selected.
Places without an `emoji` property use the default yellow dot.
