import type { MapPoiPin } from '../mapTypes';

export type PinPoint = {pin:MapPoiPin; x:number; y:number};
export type PinCluster = PinPoint & {members:MapPoiPin[]};
export type CanvasProps = {
  pois:MapPoiPin[];
  activeId?:string|null;
  onSelect:(pin:MapPoiPin, group?:MapPoiPin[])=>void;
  route?:MapPoiPin[];
};

// Group by actual marker separation. Keep the first pin as a stable anchor.
export function cluster(points:PinPoint[], radius=46) {
  const groups:PinCluster[]=[];
  for(const point of points){
    const near=groups.find(g=>Math.hypot(g.x-point.x,g.y-point.y)<radius);
    if(near) near.members.push(point.pin);
    else groups.push({...point,members:[point.pin]});
  }
  return groups;
}