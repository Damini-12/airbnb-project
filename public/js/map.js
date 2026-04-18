function getRedIcon() {
  return new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}
 
const popupContent = `
  <h6>${listingTitle}</h6>
  <p>Exact Location will be provided after booking</p>
`; 

 // console.log(coordinates);
  const lng = coordinates[0];
  const lat = coordinates[1];

  var map = L.map('map').setView([lat, lng], 13);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 9
  }).addTo(map);

  

  L.marker([lat, lng], { icon: getRedIcon() }).addTo(map)
    .bindPopup(popupContent)
    .openPopup();

