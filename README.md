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
dot. The optional `notes` property appears in the place's popup. Use
`notes_label` to label plain-text notes or to provide link text when `notes` is a
URL:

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
    "notes": "Ask for the key at reception.",
    "notes_label": "Pickup",
    "emoji": "📍"
  }
}
```

For a URL note, the popup shows a link instead; without `notes_label`, its link
text defaults to "View note". Both note properties can be omitted from places
that don't need them. The map reads this file automatically and opens a popup
when a marker is selected.
Places without an `emoji` property use the default yellow dot.
