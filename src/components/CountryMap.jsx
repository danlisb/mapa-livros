import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'

// World map highlighting the countries related to the selected book's language.
// Uses CircleMarker (no image assets) to avoid Leaflet's default-icon issue under Vite.
export default function CountryMap({ countries }) {
  return (
    <MapContainer center={[20, 0]} zoom={2} className="map" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {countries
        .filter((country) => country.latlng)
        .map((country) => (
          <CircleMarker
            key={country.code}
            center={country.latlng}
            radius={8}
            pathOptions={{ color: '#c0392b', fillColor: '#e74c3c', fillOpacity: 0.7 }}
          >
            <Popup>
              <strong>{country.name}</strong>
              {country.flag && (
                <div>
                  <img src={country.flag} alt={`Flag of ${country.name}`} width="48" />
                </div>
              )}
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  )
}
