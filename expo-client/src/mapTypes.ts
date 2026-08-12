export type MapPoiPin = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  verified?: boolean;
  secret?: boolean;
  locked?: boolean;
};
