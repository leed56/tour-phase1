/** Subtle dark styling for Google Maps on native. */
export const royalMapDarkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0d1f1b' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8ea79f' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#071512' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2f29' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#243b34' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#06110f' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#122820' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#2d4a40' }] },
];

export const sriLankaMapRegion = {
  latitude: 7.8731,
  longitude: 80.7718,
  latitudeDelta: 4.2,
  longitudeDelta: 2.8,
};
