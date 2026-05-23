export interface POIMapPoint {
  id: string;
  name: string;
  region: string;
  category: string;
  crowdLevel: 'Low' | 'Medium' | 'High';
  x: number;
  y: number;
}

export const poiMapPoints: POIMapPoint[] = [
  { id: 'sigiriya-rock', name: 'Sigiriya', region: 'Matale', category: 'Heritage', crowdLevel: 'High', x: 55, y: 35 },
  { id: 'tooth-temple', name: 'Kandy', region: 'Kandy', category: 'Religious', crowdLevel: 'High', x: 49, y: 51 },
  { id: 'nuwara-eliya', name: 'Nuwara Eliya', region: 'Central', category: 'Hill Country', crowdLevel: 'Medium', x: 53, y: 62 },
  { id: 'ella-nine-arch', name: 'Ella', region: 'Uva', category: 'Hill Country', crowdLevel: 'High', x: 60, y: 68 },
  { id: 'yala-national-park', name: 'Yala', region: 'South East', category: 'Wildlife', crowdLevel: 'High', x: 68, y: 82 },
  { id: 'galle-fort', name: 'Galle Fort', region: 'Galle', category: 'Heritage', crowdLevel: 'High', x: 35, y: 88 },
  { id: 'mirissa-beach', name: 'Mirissa', region: 'South Coast', category: 'Beach', crowdLevel: 'High', x: 45, y: 91 },
  { id: 'trincomalee', name: 'Trincomalee', region: 'East Coast', category: 'Beach', crowdLevel: 'Medium', x: 75, y: 29 },
  { id: 'arugam-bay', name: 'Arugam Bay', region: 'East Coast', category: 'Beach', crowdLevel: 'Medium', x: 76, y: 74 },
  { id: 'wilpattu', name: 'Wilpattu', region: 'North West', category: 'Wildlife', crowdLevel: 'Low', x: 36, y: 22 }
];
