import { useEffect, useRef } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Copy, ExternalLink, Trash2 } from 'lucide-react';
import {
  LatLngPoint,
  MARKER_TYPE_META,
  TacticalCircle,
  TacticalMarker,
  TacticalPath,
  TacticalZone,
  formatCoords,
  formatDistance,
} from '../utils/tacticalMapMath';

interface VectorOverlaysProps {
  paths: TacticalPath[];
  zones: TacticalZone[];
  circles: TacticalCircle[];
  draftPoints: LatLngPoint[];
  draftMode: 'route' | 'evac' | 'zone' | null;
}

/**
 * Renders interactive Polyline, Polygon, and Circle overlays imperatively
 * using useRef storage to avoid React state/overlay re-creation loops.
 */
export function TacticalVectorOverlays({
  paths,
  zones,
  circles,
  draftPoints,
  draftMode,
}: VectorOverlaysProps) {
  const map = useMap();
  const overlaysRef = useRef<(google.maps.Polyline | google.maps.Polygon | google.maps.Circle)[]>([]);

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;

    // Clear previous overlays cleanly before rendering current layer state
    for (const overlay of overlaysRef.current) {
      overlay.setMap(null);
    }
    overlaysRef.current = [];

    // Committed paths
    for (const p of paths) {
      if (p.points.length < 2) continue;
      const color = p.kind === 'evac' ? '#22C55E' : '#F59E0B';
      const poly = new google.maps.Polyline({
        path: p.points,
        geodesic: true,
        strokeColor: color,
        strokeOpacity: 0.95,
        strokeWeight: 4,
        map,
        icons: [
          {
            icon: {
              path: google.maps.SymbolPath.FORWARD_OPEN_ARROW,
              scale: 2.5,
              strokeColor: color,
            },
            offset: '100%',
          },
        ],
      });
      overlaysRef.current.push(poly);
    }

    // Committed zones (containment polygons)
    for (const z of zones) {
      if (z.points.length < 3) continue;
      const polygon = new google.maps.Polygon({
        paths: z.points,
        strokeColor: '#EF4444',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: '#EF4444',
        fillOpacity: 0.16,
        map,
      });
      overlaysRef.current.push(polygon);
    }

    // Committed perimeter circles
    for (const c of circles) {
      const color = c.kind === 'inner' ? '#EF4444' : '#3B82F6';
      const circle = new google.maps.Circle({
        center: c.center,
        radius: c.radiusMeters,
        strokeColor: color,
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: c.kind === 'inner' ? 0.14 : 0.08,
        map,
      });
      overlaysRef.current.push(circle);
    }

    // Live drawing preview
    if (draftMode && draftPoints.length >= 1) {
      if (draftMode === 'zone' && draftPoints.length >= 3) {
        const previewPoly = new google.maps.Polygon({
          paths: draftPoints,
          strokeColor: '#FDE047',
          strokeOpacity: 0.95,
          strokeWeight: 2,
          fillColor: '#FDE047',
          fillOpacity: 0.16,
          map,
        });
        overlaysRef.current.push(previewPoly);
      } else if (draftPoints.length >= 2) {
        const previewLine = new google.maps.Polyline({
          path: draftPoints,
          geodesic: true,
          strokeColor: draftMode === 'evac' ? '#4ADE80' : '#FDE047',
          strokeOpacity: 0.95,
          strokeWeight: 3,
          map,
        });
        overlaysRef.current.push(previewLine);
      }

      // Draw crisp dot vertices for draft points
      for (const pt of draftPoints) {
        const vertex = new google.maps.Circle({
          center: pt,
          radius: 4,
          strokeColor: '#111312',
          strokeWeight: 1,
          fillColor: '#FDE047',
          fillOpacity: 1,
          map,
        });
        overlaysRef.current.push(vertex);
      }
    }

    return () => {
      for (const overlay of overlaysRef.current) {
        overlay.setMap(null);
      }
      overlaysRef.current = [];
    };
  }, [map, paths, zones, circles, draftPoints, draftMode]);

  return null;
}

interface TacticalMarkerItemProps {
  marker: TacticalMarker;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCloseInfo: () => void;
  onDelete: (id: string) => void;
  onCopyCoords: (text: string) => void;
}

export function TacticalMarkerItem({
  marker,
  isSelected,
  onSelect,
  onCloseInfo,
  onDelete,
  onCopyCoords,
}: TacticalMarkerItemProps) {
  const [markerRef, markerInstance] = useAdvancedMarkerRef();
  const meta = MARKER_TYPE_META[marker.type];
  const coordsStr = formatCoords(marker.position);
  const navUrl = `https://www.google.com/maps/search/?api=1&query=${marker.position.lat},${marker.position.lng}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={marker.position}
        title={`${meta.code}: ${marker.label}`}
        onClick={() => onSelect(marker.id)}
      >
        <div
          className={`flex items-center gap-1 rounded border-2 px-1.5 py-0.5 text-[11px] font-bold tracking-wide shadow-md transition-transform ${
            isSelected ? 'scale-110' : 'hover:scale-105'
          }`}
          style={{
            backgroundColor: meta.bg,
            borderColor: isSelected ? '#FFFFFF' : meta.border,
            color: meta.text,
          }}
        >
          <span>{meta.shortLabel}</span>
        </div>
      </AdvancedMarker>

      {isSelected && markerInstance && (
        <InfoWindow
          anchor={markerInstance}
          maxWidth={260}
          onCloseClick={onCloseInfo}
        >
          <div className="space-y-2 p-1 text-[#171917]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#5C625B]">
                {meta.code} · {meta.label}
              </div>
              <div className="text-sm font-bold leading-snug">
                {marker.label}
              </div>
              {marker.notes && (
                <p className="mt-1 text-xs leading-relaxed text-[#3F453E]">
                  {marker.notes}
                </p>
              )}
            </div>

            <div className="font-mono-data border-t border-[#E2E0D8] pt-1.5 text-[11px] text-[#5C625B]">
              {coordsStr}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onCopyCoords(coordsStr)}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CFCDBB] bg-[#F8F7F3] px-2 py-1 text-[11px] font-medium text-[#171917] hover:bg-[#E7E5DD]"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
                คัดลอกพิกัด
              </button>
              <a
                href={navUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-[#CFCDBB] bg-[#F8F7F3] px-2 py-1 text-[11px] font-medium text-[#171917] hover:bg-[#E7E5DD]"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                นำทาง
              </a>
              <button
                type="button"
                onClick={() => onDelete(marker.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#DC2626]/40 bg-[#FEE2E2] px-2 py-1 text-[11px] font-medium text-[#991B1B] hover:bg-[#FECACA]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                ลบ
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface DraftSummaryProps {
  distanceMeters: number;
}

export function DraftDistanceBadge({ distanceMeters }: DraftSummaryProps) {
  return (
    <span className="font-mono-data text-xs font-medium text-[#D99B26]">
      {formatDistance(distanceMeters)}
    </span>
  );
}
