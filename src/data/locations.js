// REAL geographic data: approximate WGS-84 coordinates of the requested Dhaka landmarks
// (entered from general knowledge, NOT fetched from OpenStreetMap at build time - verify
// before using for navigation). The Map screen draws them on OpenStreetMap tiles.
export const LOCATIONS = [
  { id: 'nilkhet', name: 'Nilkhet', lat: 23.7336, lng: 90.3859 },
  { id: 'shyamoli', name: 'Shyamoli', lat: 23.7745, lng: 90.3654 },
  { id: 'mohammadpur', name: 'Mohammadpur', lat: 23.7581, lng: 90.3593 },
  { id: 'asad-gate', name: 'Asad Gate', lat: 23.7676, lng: 90.3722 },
  { id: 'sangsad-bhaban', name: 'Sangsad Bhaban', lat: 23.7625, lng: 90.3783 },
  { id: 'dhanmondi', name: 'Dhanmondi', lat: 23.7461, lng: 90.3742 },
  { id: 'new-market', name: 'New Market', lat: 23.734, lng: 90.3846 },
  { id: 'bashundhara-city', name: 'Bashundhara City', lat: 23.751, lng: 90.3909 },
  { id: 'mirpur-10', name: 'Mirpur 10', lat: 23.8069, lng: 90.3687 },
  { id: 'farmgate', name: 'Farmgate', lat: 23.7578, lng: 90.3896 },
  { id: 'shahbag', name: 'Shahbag', lat: 23.7389, lng: 90.3958 },
  { id: 'gulistan', name: 'Gulistan', lat: 23.7279, lng: 90.4129 },
  { id: 'sadarghat', name: 'Sadarghat', lat: 23.7088, lng: 90.4072 },
  { id: 'uttara', name: 'Uttara', lat: 23.8759, lng: 90.3795 },
  { id: 'banani', name: 'Banani', lat: 23.7937, lng: 90.4066 },
  { id: 'mohakhali', name: 'Mohakhali', lat: 23.7782, lng: 90.4049 },
  { id: 'karwan-bazar', name: 'Karwan Bazar', lat: 23.7513, lng: 90.3936 },
  { id: 'jatrabari', name: 'Jatrabari', lat: 23.7104, lng: 90.4344 },
  { id: 'sayedabad', name: 'Sayedabad', lat: 23.7101, lng: 90.4217 },
  { id: 'dhanmondi-15', name: 'Dhanmondi 15', lat: 23.7395, lng: 90.3699 },
  { id: 'motijheel', name: 'Motijheel', lat: 23.733, lng: 90.4172 },
  { id: 'gulshan-1', name: 'Gulshan 1', lat: 23.7806, lng: 90.4167 },
  { id: 'agargaon', name: 'Agargaon', lat: 23.7774, lng: 90.38 },
  { id: 'pallabi', name: 'Pallabi', lat: 23.825, lng: 90.364 },
  { id: 'new-eskaton', name: 'New Eskaton', lat: 23.749, lng: 90.403 },
];
export const byId = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));
export const DHAKA_CENTER = [23.78, 90.395];

/** Great-circle distance in km. */
export function distanceKm(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** Rough road distance estimate (straight line x 1.35). The Map screen can show the real OSRM route length instead. */
export const roadKm = (a, b) => distanceKm(a, b) * 1.35;
/** Length in metres of the playable 3D trip for a given real road distance. */
export const gameMeters = (km) => Math.round(Math.min(1800, Math.max(350, km * 260)));
export function nearestLocation(lat, lng) {
  let best = null, bd = 1e9;
  for (const l of LOCATIONS) {
    const d = distanceKm({ lat, lng }, l);
    if (d < bd) { bd = d; best = l; }
  }
  return best;
}
export const interpolate = (a, b, t) => ({ lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t });
