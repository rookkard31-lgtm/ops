export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type TacticalMarkerType = 'CMD' | 'ENT' | 'BLK' | 'SNP' | 'MED' | 'OBJ';

export interface TacticalMarker {
  id: string;
  type: TacticalMarkerType;
  label: string;
  notes: string;
  position: LatLngPoint;
  createdAt: string;
}

export interface TacticalPath {
  id: string;
  label: string;
  kind: 'route' | 'evac';
  points: LatLngPoint[];
}

export interface TacticalZone {
  id: string;
  label: string;
  points: LatLngPoint[];
}

export interface TacticalCircle {
  id: string;
  label: string;
  center: LatLngPoint;
  radiusMeters: number;
  kind: 'inner' | 'outer';
}

export interface TacticalPlan {
  id: string;
  name: string;
  updatedAt: string;
  markers: TacticalMarker[];
  paths: TacticalPath[];
  zones: TacticalZone[];
  circles: TacticalCircle[];
}

export interface MarkerTypeMeta {
  type: TacticalMarkerType;
  code: string;
  label: string;
  shortLabel: string;
  bg: string;
  border: string;
  text: string;
}

export const MARKER_TYPE_META: Record<TacticalMarkerType, MarkerTypeMeta> = {
  CMD: {
    type: 'CMD',
    code: 'CMD',
    label: 'กองบัญชาการ / รวมพล',
    shortLabel: 'CMD',
    bg: '#1D4ED8',
    border: '#93C5FD',
    text: '#FFFFFF',
  },
  ENT: {
    type: 'ENT',
    code: 'ENT',
    label: 'จุดเข้าตี / ทางเข้า',
    shortLabel: 'ENT',
    bg: '#D99B26',
    border: '#FDE68A',
    text: '#111312',
  },
  BLK: {
    type: 'BLK',
    code: 'BLK',
    label: 'จุดสกัด / ปิดกั้น',
    shortLabel: 'BLK',
    bg: '#B45309',
    border: '#FCD34D',
    text: '#FFFFFF',
  },
  SNP: {
    type: 'SNP',
    code: 'SNP',
    label: 'จุดสังเกตการณ์สูง',
    shortLabel: 'OBS',
    bg: '#334155',
    border: '#CBD5E1',
    text: '#FFFFFF',
  },
  MED: {
    type: 'MED',
    code: 'MED',
    label: 'จุดแพทย์ / อพยพ',
    shortLabel: 'MED',
    bg: '#15803D',
    border: '#86EFAC',
    text: '#FFFFFF',
  },
  OBJ: {
    type: 'OBJ',
    code: 'OBJ',
    label: 'เป้าหมาย / พื้นที่เฝ้าระวัง',
    shortLabel: 'OBJ',
    bg: '#B91C1C',
    border: '#FCA5A5',
    text: '#FFFFFF',
  },
};

export const MARKER_TYPES: TacticalMarkerType[] = ['CMD', 'ENT', 'BLK', 'SNP', 'MED', 'OBJ'];

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return EARTH_RADIUS_M * c;
}

export function calculatePolylineLengthMeters(points: LatLngPoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += haversineDistanceMeters(points[i - 1], points[i]);
  }
  return total;
}

/** Spherical excess approximation (accurate for tactical city/building polygons). */
export function calculatePolygonAreaSqM(points: LatLngPoint[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    sum += toRad(p2.lng - p1.lng) * (2 + Math.sin(toRad(p1.lat)) + Math.sin(toRad(p2.lat)));
  }
  return Math.abs((sum * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2);
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0 ม.';
  if (meters < 1000) return `${Math.round(meters)} ม.`;
  return `${(meters / 1000).toFixed(2)} กม.`;
}

export function formatArea(sqMeters: number): string {
  if (!Number.isFinite(sqMeters) || sqMeters <= 0) return '0 ตร.ม.';
  if (sqMeters < 1600) return `${Math.round(sqMeters).toLocaleString('th-TH')} ตร.ม.`;
  const rai = sqMeters / 1600;
  return `${rai.toFixed(2)} ไร่`;
}

export function formatCoords(point: LatLngPoint): string {
  return `${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}`;
}

export function exportPlanAsGeoJson(plan: TacticalPlan): string {
  const features: Record<string, unknown>[] = [];

  for (const marker of plan.markers) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [marker.position.lng, marker.position.lat],
      },
      properties: {
        kind: 'marker',
        markerType: marker.type,
        label: marker.label,
        notes: marker.notes,
        createdAt: marker.createdAt,
      },
    });
  }

  for (const path of plan.paths) {
    if (path.points.length < 2) continue;
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: path.points.map((pt) => [pt.lng, pt.lat]),
      },
      properties: {
        kind: path.kind,
        label: path.label,
        distanceMeters: Math.round(calculatePolylineLengthMeters(path.points)),
      },
    });
  }

  for (const zone of plan.zones) {
    if (zone.points.length < 3) continue;
    const closed = [...zone.points, zone.points[0]];
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [closed.map((pt) => [pt.lng, pt.lat])],
      },
      properties: {
        kind: 'zone',
        label: zone.label,
        areaSqMeters: Math.round(calculatePolygonAreaSqM(zone.points)),
      },
    });
  }

  for (const circle of plan.circles) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [circle.center.lng, circle.center.lat],
      },
      properties: {
        kind: 'circle',
        circleKind: circle.kind,
        label: circle.label,
        radiusMeters: circle.radiusMeters,
      },
    });
  }

  return JSON.stringify(
    {
      type: 'FeatureCollection',
      name: plan.name,
      features,
    },
    null,
    2
  );
}

export function createDefaultPlan(name = 'แผนซ้อมปฏิบัติการ #1'): TacticalPlan {
  return {
    id: `plan-${Date.now()}`,
    name,
    updatedAt: new Date().toISOString(),
    markers: [],
    paths: [],
    zones: [],
    circles: [],
  };
}
