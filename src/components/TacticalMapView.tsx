import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  MapMouseEvent,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Check,
  ChevronDown,
  Circle as CircleIcon,
  Copy,
  CornerUpRight,
  Crosshair,
  Download,
  Hand,
  MapPin,
  Pentagon,
  Plus,
  Route as RouteIcon,
  Search,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  LatLngPoint,
  MARKER_TYPE_META,
  MARKER_TYPES,
  TacticalMarker,
  TacticalMarkerType,
  TacticalPlan,
  calculatePolygonAreaSqM,
  calculatePolylineLengthMeters,
  createDefaultPlan,
  exportPlanAsGeoJson,
  formatArea,
  formatCoords,
  formatDistance,
} from '../utils/tacticalMapMath';
import { usePlacesAutocomplete } from '../hooks/usePlacesAutocomplete';
import {
  TacticalMarkerItem,
  TacticalVectorOverlays,
} from './TacticalMapOverlays';

type MapTool = 'pan' | 'marker' | 'route' | 'evac' | 'zone' | 'circle';
type MapLayer = 'hybrid' | 'roadmap' | 'terrain';

const DEFAULT_CENTER: LatLngPoint = { lat: 13.7563, lng: 100.5018 }; // Bangkok default overview
const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

interface PlaceSearchBoxProps {
  onJumpTo: (center: LatLngPoint, zoom?: number) => void;
}

function PlaceSearchBox({ onJumpTo }: PlaceSearchBoxProps) {
  const placesLib = useMapsLibrary('places');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { suggestions, isLoading, error, retry, resetSession } = usePlacesAutocomplete(query);

  const handleSelect = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      try {
        await place.fetchFields({
          fields: ['location', 'viewport', 'displayName'],
        });
        if (place.location) {
          onJumpTo(
            { lat: place.location.lat(), lng: place.location.lng() },
            17
          );
        }
        setQuery(place.displayName ?? suggestion.placePrediction.text.text);
        setOpen(false);
        resetSession();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Place fetchFields failed:', err);
      }
    },
    [placesLib, onJumpTo, resetSession]
  );

  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#788076]"
        aria-hidden="true"
      />
      <label htmlFor="tactical-map-search" className="sr-only">
        ค้นหาสถานที่หรืออาคารจริง
      </label>
      <input
        id="tactical-map-search"
        type="search"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        placeholder="ค้นหาสถานที่ อาคาร หรือถนนจริง..."
        className="min-h-[42px] w-full rounded-md border border-[#CFCDBB] bg-white pr-9 pl-9 text-sm text-[#171917] placeholder:text-[#788076] focus:border-[#D99B26] focus:outline-none focus:ring-1 focus:ring-[#D99B26] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
      />
      {query && (
        <button
          type="button"
          aria-label="ล้างคำค้นหาสถานที่"
          onClick={() => {
            setQuery('');
            resetSession();
          }}
          className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[#788076] hover:text-[#171917] dark:hover:text-[#EAEBE6]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {open && (isLoading || error || suggestions.length > 0) && (
        <div className="absolute top-full right-0 left-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-md border border-[#CFCDBB] bg-white shadow-lg dark:border-[#2F3530] dark:bg-[#181B19]">
          {isLoading && (
            <div className="px-3 py-2.5 text-xs text-[#646A63] dark:text-[#98A096]">
              กำลังค้นหาสถานที่...
            </div>
          )}
          {error && (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs text-[#B91C1C] dark:text-[#F09A8D]">
              <span>{error}</span>
              <button
                type="button"
                onClick={retry}
                className="cursor-pointer underline"
              >
                ลองใหม่
              </button>
            </div>
          )}
          {!isLoading &&
            !error &&
            suggestions.map((s) => {
              const pred = s.placePrediction;
              if (!pred) return null;
              return (
                <button
                  key={pred.placeId || pred.text.text}
                  type="button"
                  onClick={() => {
                    void handleSelect(s);
                  }}
                  className="block w-full cursor-pointer border-b border-[#ECEAE3] px-3 py-2.5 text-left text-sm text-[#171917] last:border-b-0 hover:bg-[#F2F1EC] dark:border-[#262B27] dark:text-[#EAEBE6] dark:hover:bg-[#232824]"
                >
                  {pred.text.text}
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}

interface CameraControllerProps {
  target: { center: LatLngPoint; zoom: number; nonce: number } | null;
}

function CameraController({ target }: CameraControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;
    map.panTo(target.center);
    map.setZoom(target.zoom);
  }, [map, target]);

  return null;
}

interface TacticalMapViewProps {
  plans: TacticalPlan[];
  activePlanId: string;
  onSelectPlan: (id: string) => void;
  onUpdatePlan: (next: TacticalPlan) => void;
  onCreatePlan: (name: string) => void;
  onDeletePlan: (id: string) => void;
}

export function TacticalMapView({
  plans,
  activePlanId,
  onSelectPlan,
  onUpdatePlan,
  onCreatePlan,
  onDeletePlan,
}: TacticalMapViewProps) {
  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) ?? plans[0],
    [plans, activePlanId]
  );

  const [tool, setTool] = useState<MapTool>('pan');
  const [markerType, setMarkerType] = useState<TacticalMarkerType>('ENT');
  const [mapLayer, setMapLayer] = useState<MapLayer>('hybrid');
  const [circleRadius, setCircleRadius] = useState<number>(100);
  const [circleKind, setCircleKind] = useState<'inner' | 'outer'>('inner');

  const [draftPoints, setDraftPoints] = useState<LatLngPoint[]>([]);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [cameraTarget, setCameraTarget] = useState<{
    center: LatLngPoint;
    zoom: number;
    nonce: number;
  } | null>(null);

  const [newPlanName, setNewPlanName] = useState('');
  const [showNewPlanForm, setShowNewPlanForm] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearPlan, setConfirmClearPlan] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage((prev) => (prev === msg ? null : prev)), 2600);
  }, []);

  const selectedMarker = useMemo(
    () => activePlan.markers.find((m) => m.id === selectedMarkerId) ?? null,
    [activePlan.markers, selectedMarkerId]
  );

  const handleJumpTo = useCallback((center: LatLngPoint, zoom = 17) => {
    setCameraTarget({ center, zoom, nonce: Date.now() });
  }, []);

  const handleLocateGps = () => {
    if (!navigator.geolocation) {
      flashStatus('อุปกรณ์นี้ไม่รองรับ GPS ในเบราว์เซอร์');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        handleJumpTo(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          17
        );
        flashStatus('ย้ายไปยังตำแหน่งปัจจุบันแล้ว');
      },
      () => {
        setGpsLoading(false);
        flashStatus('ไม่สามารถเข้าถึงตำแหน่ง GPS ได้ กรุณาอนุญาตสิทธิ์ตำแหน่ง');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapClick = (event: MapMouseEvent) => {
    const latLng = event.detail.latLng;
    if (!latLng) return;
    const point: LatLngPoint = { lat: latLng.lat, lng: latLng.lng };

    if (tool === 'pan') {
      setSelectedMarkerId(null);
      return;
    }

    if (tool === 'marker') {
      const countOfType = activePlan.markers.filter((m) => m.type === markerType).length + 1;
      const meta = MARKER_TYPE_META[markerType];
      const newMarker: TacticalMarker = {
        id: `mk-${Date.now()}`,
        type: markerType,
        label: `${meta.code}-${countOfType}`,
        notes: '',
        position: point,
        createdAt: new Date().toISOString(),
      };
      onUpdatePlan({
        ...activePlan,
        updatedAt: new Date().toISOString(),
        markers: [...activePlan.markers, newMarker],
      });
      setSelectedMarkerId(newMarker.id);
      flashStatus(`วางหมุด ${newMarker.label} แล้ว`);
      return;
    }

    if (tool === 'circle') {
      const label =
        circleKind === 'inner'
          ? `โซนใน ${circleRadius} ม.`
          : `วงนอก ${circleRadius} ม.`;
      onUpdatePlan({
        ...activePlan,
        updatedAt: new Date().toISOString(),
        circles: [
          ...activePlan.circles,
          {
            id: `cir-${Date.now()}`,
            label,
            center: point,
            radiusMeters: circleRadius,
            kind: circleKind,
          },
        ],
      });
      flashStatus(`เพิ่ม${label}แล้ว`);
      return;
    }

    if (tool === 'route' || tool === 'evac' || tool === 'zone') {
      setDraftPoints((prev) => [...prev, point]);
    }
  };

  const commitDraft = () => {
    if (tool === 'route' || tool === 'evac') {
      if (draftPoints.length < 2) {
        flashStatus('แตะอย่างน้อย 2 จุดบนแผนที่เพื่อสร้างเส้นทาง');
        return;
      }
      const label =
        tool === 'route'
          ? `แนวเข้าตี ${activePlan.paths.filter((p) => p.kind === 'route').length + 1}`
          : `เส้นอพยพ ${activePlan.paths.filter((p) => p.kind === 'evac').length + 1}`;
      onUpdatePlan({
        ...activePlan,
        updatedAt: new Date().toISOString(),
        paths: [
          ...activePlan.paths,
          {
            id: `path-${Date.now()}`,
            label,
            kind: tool,
            points: draftPoints,
          },
        ],
      });
      setDraftPoints([]);
      flashStatus(`บันทึก${label}แล้ว`);
      return;
    }

    if (tool === 'zone') {
      if (draftPoints.length < 3) {
        flashStatus('แตะอย่างน้อย 3 จุดเพื่อปิดกรอบพื้นที่โซน');
        return;
      }
      const label = `โซนควบคุม ${activePlan.zones.length + 1}`;
      onUpdatePlan({
        ...activePlan,
        updatedAt: new Date().toISOString(),
        zones: [
          ...activePlan.zones,
          {
            id: `zone-${Date.now()}`,
            label,
            points: draftPoints,
          },
        ],
      });
      setDraftPoints([]);
      flashStatus(`บันทึก${label}แล้ว`);
    }
  };

  const switchTool = (next: MapTool) => {
    if (next !== tool) {
      setDraftPoints([]);
      setTool(next);
    }
  };

  const handleDeleteMarker = (id: string) => {
    onUpdatePlan({
      ...activePlan,
      updatedAt: new Date().toISOString(),
      markers: activePlan.markers.filter((m) => m.id !== id),
    });
    if (selectedMarkerId === id) setSelectedMarkerId(null);
  };

  const handleUpdateMarkerField = (
    id: string,
    patch: Partial<Pick<TacticalMarker, 'label' | 'notes' | 'type'>>
  ) => {
    onUpdatePlan({
      ...activePlan,
      updatedAt: new Date().toISOString(),
      markers: activePlan.markers.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const handleCopyCoords = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(text);
      flashStatus(`คัดลอกพิกัด ${text} แล้ว`);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      flashStatus('ไม่สามารถคัดลอกพิกัดได้');
    }
  };

  const handleExportGeoJson = () => {
    const content = exportPlanAsGeoJson(activePlan);
    const blob = new Blob([content], { type: 'application/geo+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePlan.name.replace(/\s+/g, '-')}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('ส่งออกไฟล์แผนที่ GeoJSON แล้ว');
  };

  const handleCreatePlanSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newPlanName.trim();
    if (!trimmed) return;
    onCreatePlan(trimmed);
    setNewPlanName('');
    setShowNewPlanForm(false);
    setDraftPoints([]);
    setSelectedMarkerId(null);
  };

  const handleClearActivePlan = () => {
    onUpdatePlan({
      ...createDefaultPlan(activePlan.name),
      id: activePlan.id,
    });
    setDraftPoints([]);
    setSelectedMarkerId(null);
    setConfirmClearPlan(false);
    flashStatus('ล้างหมุดและเส้นในแผนนี้แล้ว');
  };

  const draftDistance = useMemo(
    () => calculatePolylineLengthMeters(draftPoints),
    [draftPoints]
  );

  const draftArea = useMemo(
    () => calculatePolygonAreaSqM(draftPoints),
    [draftPoints]
  );

  const totalPlanDistance = useMemo(
    () => activePlan.paths.reduce((sum, p) => sum + calculatePolylineLengthMeters(p.points), 0),
    [activePlan.paths]
  );

  const totalElements =
    activePlan.markers.length +
    activePlan.paths.length +
    activePlan.zones.length +
    activePlan.circles.length;

  const toolButtons: { id: MapTool; label: string; icon: typeof Hand }[] = [
    { id: 'pan', label: 'เลื่อนดู', icon: Hand },
    { id: 'marker', label: 'วางหมุด', icon: MapPin },
    { id: 'route', label: 'แนวเข้าตี', icon: RouteIcon },
    { id: 'evac', label: 'เส้นอพยพ', icon: CornerUpRight },
    { id: 'zone', label: 'วาดโซน', icon: Pentagon },
    { id: 'circle', label: 'วงรัศมี', icon: CircleIcon },
  ];

  const renderMissingKeyFallback = (
    <div className="flex h-[460px] flex-col items-center justify-center rounded-lg border border-dashed border-[#CFCDBB] bg-white p-6 text-center dark:border-[#2F3530] dark:bg-[#181B19]">
      <p className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
        ยังไม่ได้ตั้งค่าคีย์ Google Maps API
      </p>
      <p className="mt-2 max-w-md text-sm text-[#5C625B] dark:text-[#A3A9A1]">
        กรุณาตั้งค่า <span className="font-mono-data">VITE_GOOGLE_MAPS_API_KEY</span> ในการตั้งค่าแอปก่อนเปิดใช้งานแผนที่จริง
      </p>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 pt-5 pb-24 sm:px-6 md:pb-12">
      {/* Header & Plan Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171917] sm:text-3xl dark:text-[#EAEBE6]">
            แผนที่วางแผนยุทธวิธี (SWAT)
          </h1>
          <p className="mt-1 text-sm text-[#5C625B] dark:text-[#A3A9A1]">
            แตะบนแผนที่จริงเพื่อวางจุดทีม จุดเข้าตี เส้นอพยพ โซนควบคุม และวงรัศมี พร้อมบันทึกในเครื่องและส่งออก GeoJSON
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="plan-select" className="sr-only">
            เลือกแผนปฏิบัติการ
          </label>
          <div className="relative">
            <select
              id="plan-select"
              value={activePlan.id}
              onChange={(e) => {
                onSelectPlan(e.target.value);
                setDraftPoints([]);
                setSelectedMarkerId(null);
              }}
              className="min-h-[42px] min-w-[196px] cursor-pointer appearance-none rounded-md border border-[#CFCDBB] bg-white pr-9 pl-3 text-sm font-medium text-[#171917] focus:border-[#D99B26] focus:outline-none dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6]"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-[#646A63] dark:text-[#98A096]"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowNewPlanForm((v) => !v)}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] bg-white px-3 text-sm font-medium text-[#171917] hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            แผนใหม่
          </button>

          <button
            type="button"
            disabled={totalElements === 0}
            onClick={handleExportGeoJson}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-md border border-transparent bg-[#D99B26] px-3.5 text-sm font-semibold text-[#111312] hover:bg-[#E5AA38] disabled:cursor-not-allowed disabled:border-[#CFCDBB] disabled:bg-[#E8E6DF] disabled:text-[#788076] dark:disabled:border-[#2F3530] dark:disabled:bg-[#1F2320] dark:disabled:text-[#7D857B]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            ส่งออก GeoJSON
          </button>
        </div>
      </div>

      {/* Inline New Plan Form */}
      {showNewPlanForm && (
        <form
          onSubmit={handleCreatePlanSubmit}
          className="flex flex-col gap-2 rounded-lg border border-[#D99B26]/60 bg-white p-4 sm:flex-row sm:items-center dark:bg-[#181B19]"
        >
          <label htmlFor="new-plan-name" className="sr-only">
            ชื่อแผนใหม่
          </label>
          <input
            id="new-plan-name"
            type="text"
            value={newPlanName}
            onChange={(e) => setNewPlanName(e.target.value)}
            placeholder="ตั้งชื่อแผน เช่น ซ้อมเข้าอาคาร B ชั้น 1"
            className="min-h-[42px] flex-1 rounded-md border border-[#CFCDBB] bg-[#F8F7F3] px-3 text-sm text-[#171917] placeholder:text-[#788076] focus:border-[#D99B26] focus:outline-none dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[42px] cursor-pointer rounded-md bg-[#D99B26] px-4 text-sm font-semibold text-[#111312]"
            >
              สร้างแผน
            </button>
            <button
              type="button"
              onClick={() => setShowNewPlanForm(false)}
              className="min-h-[42px] cursor-pointer rounded-md border border-[#CFCDBB] px-3 text-sm dark:border-[#2F3530]"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      )}

      {/* Main Split Layout: Map Workspace + Tactical Sidebar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-8">
          {/* Toolbar */}
          <div className="space-y-2.5 rounded-lg border border-[#D7D5CE] bg-white p-3 dark:border-[#262B27] dark:bg-[#181B19]">
            <div
              role="toolbar"
              aria-label="เครื่องมือวาดบนแผนที่"
              className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center"
            >
              {toolButtons.map((btn) => {
                const Icon = btn.icon;
                const active = tool === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => switchTool(btn.id)}
                    className={`inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-xs font-semibold transition-colors sm:px-3 ${
                      active
                        ? 'border-[#D99B26] bg-[#D99B26] text-[#111312]'
                        : 'border-[#CFCDBB] bg-[#F8F7F3] text-[#3F453E] hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#C5CBC3]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sub-options depending on active tool */}
            {tool === 'marker' && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-[#ECEAE3] pt-2.5 dark:border-[#262B27]">
                {MARKER_TYPES.map((t) => {
                  const meta = MARKER_TYPE_META[t];
                  const active = markerType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMarkerType(t)}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#D99B26] bg-[#D99B26]/15 text-[#171917] dark:text-[#EAEBE6]'
                          : 'border-[#CFCDBB] text-[#5C625B] dark:border-[#2F3530] dark:text-[#A3A9A1]'
                      }`}
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: meta.bg }}
                        aria-hidden="true"
                      />
                      <span>{meta.code}</span>
                      <span className="hidden sm:inline">· {meta.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {tool === 'circle' && (
              <div className="flex flex-wrap items-center gap-3 border-t border-[#ECEAE3] pt-2.5 text-xs dark:border-[#262B27]">
                <div className="flex items-center gap-1 rounded border border-[#CFCDBB] p-0.5 dark:border-[#2F3530]">
                  <button
                    type="button"
                    onClick={() => setCircleKind('inner')}
                    className={`min-h-[34px] cursor-pointer rounded px-2.5 font-medium ${
                      circleKind === 'inner'
                        ? 'bg-[#EF4444] text-white'
                        : 'text-[#5C625B] dark:text-[#A3A9A1]'
                    }`}
                  >
                    โซนใน (แดง)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCircleKind('outer')}
                    className={`min-h-[34px] cursor-pointer rounded px-2.5 font-medium ${
                      circleKind === 'outer'
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#5C625B] dark:text-[#A3A9A1]'
                    }`}
                  >
                    วงนอก (น้ำเงิน)
                  </button>
                </div>

                <label className="flex items-center gap-2 text-[#3F453E] dark:text-[#C5CBC3]">
                  <span>รัศมี</span>
                  <input
                    type="range"
                    min={25}
                    max={500}
                    step={25}
                    value={circleRadius}
                    onChange={(e) => setCircleRadius(Number(e.target.value))}
                    className="w-32 accent-[#D99B26]"
                  />
                  <span className="font-mono-data font-semibold text-[#B87A14] dark:text-[#D99B26]">
                    {circleRadius} ม.
                  </span>
                </label>
              </div>
            )}

            {(tool === 'route' || tool === 'evac' || tool === 'zone') && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE3] pt-2.5 dark:border-[#262B27]">
                <p className="text-xs text-[#4A5049] dark:text-[#B5BBB3]">
                  แตะจุดบนแผนที่แล้ว <span className="font-mono-data font-semibold">{draftPoints.length}</span> จุด
                  {draftPoints.length >= 2 && tool !== 'zone' && (
                    <> · ระยะ {formatDistance(draftDistance)}</>
                  )}
                  {draftPoints.length >= 3 && tool === 'zone' && (
                    <> · พื้นที่ {formatArea(draftArea)}</>
                  )}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={draftPoints.length === 0}
                    onClick={() => setDraftPoints((prev) => prev.slice(0, -1))}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded border border-[#CFCDBB] px-2.5 text-xs font-medium disabled:opacity-40 dark:border-[#2F3530]"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ย้อนจุด
                  </button>
                  <button
                    type="button"
                    disabled={draftPoints.length === 0}
                    onClick={() => setDraftPoints([])}
                    className="min-h-[36px] cursor-pointer rounded border border-[#CFCDBB] px-2.5 text-xs font-medium disabled:opacity-40 dark:border-[#2F3530]"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    disabled={tool === 'zone' ? draftPoints.length < 3 : draftPoints.length < 2}
                    onClick={commitDraft}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded bg-[#D99B26] px-3 text-xs font-semibold text-[#111312] disabled:opacity-40"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    บันทึกเส้น/โซน
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Map Surface */}
          {!MAPS_API_KEY ? (
            renderMissingKeyFallback
          ) : (
            <APIProvider apiKey={MAPS_API_KEY} language="th" region="TH" libraries={['marker', 'places']}>
              {/* Search & Layer Switch Bar */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <PlaceSearchBox onJumpTo={handleJumpTo} />

                <div className="flex items-center gap-1.5">
                  <div className="grid grid-cols-3 rounded-md border border-[#CFCDBB] bg-[#E8E6DF] p-0.5 dark:border-[#2F3530] dark:bg-[#181B19]">
                    {(
                      [
                        { id: 'hybrid', label: 'ดาวเทียม' },
                        { id: 'roadmap', label: 'ถนน' },
                        { id: 'terrain', label: 'ภูมิประเทศ' },
                      ] as { id: MapLayer; label: string }[]
                    ).map((layer) => (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setMapLayer(layer.id)}
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded px-2.5 text-xs font-medium ${
                          mapLayer === layer.id
                            ? 'bg-white text-[#171917] dark:bg-[#272C28] dark:text-[#D99B26]'
                            : 'text-[#555B54] dark:text-[#A3A9A1]'
                        }`}
                      >
                        {layer.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleLocateGps}
                    disabled={gpsLoading}
                    aria-label="ย้ายไปยังตำแหน่ง GPS ปัจจุบัน"
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#CFCDBB] bg-white px-3 text-xs font-medium text-[#171917] hover:border-[#B87A14] dark:border-[#2F3530] dark:bg-[#181B19] dark:text-[#EAEBE6]"
                  >
                    <Crosshair className="h-4 w-4 text-[#D99B26]" aria-hidden="true" />
                    <span className="hidden sm:inline">{gpsLoading ? 'กำลังหา...' : 'ตำแหน่งฉัน'}</span>
                  </button>
                </div>
              </div>

              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-md border border-[#D99B26]/60 bg-[#D99B26]/10 px-3 py-2 text-xs font-medium text-[#8C5B0A] dark:text-[#F3C86A]"
                >
                  {statusMessage}
                </div>
              )}

              {/* Explicit Sized Map Container (CF2) */}
              <div
                data-testid="swat-map-canvas"
                className="relative h-[460px] w-full overflow-hidden rounded-lg border border-[#D7D5CE] bg-[#181B19] sm:h-[540px] lg:h-[620px] dark:border-[#2A2F2B]"
              >
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={DEFAULT_CENTER}
                  defaultZoom={16}
                  mapTypeId={mapLayer}
                  gestureHandling="greedy"
                  clickableIcons={false}
                  streetViewControl={false}
                  fullscreenControl={true}
                  mapTypeControl={false}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  onClick={handleMapClick}
                  style={{ width: '100%', height: '100%' }}
                >
                  <CameraController target={cameraTarget} />

                  <TacticalVectorOverlays
                    paths={activePlan.paths}
                    zones={activePlan.zones}
                    circles={activePlan.circles}
                    draftPoints={draftPoints}
                    draftMode={
                      tool === 'route' || tool === 'evac' || tool === 'zone' ? tool : null
                    }
                  />

                  {activePlan.markers.map((marker) => (
                    <TacticalMarkerItem
                      key={marker.id}
                      marker={marker}
                      isSelected={selectedMarkerId === marker.id}
                      onSelect={(id) => setSelectedMarkerId(id)}
                      onCloseInfo={() => setSelectedMarkerId(null)}
                      onDelete={handleDeleteMarker}
                      onCopyCoords={handleCopyCoords}
                    />
                  ))}
                </GoogleMap>
              </div>
            </APIProvider>
          )}
        </div>

        {/* Right Side Tactical Panel */}
        <aside className="space-y-4 xl:col-span-4">
          {/* Metrics Strip */}
          <div className="grid grid-cols-2 divide-x divide-[#D7D5CE] rounded-lg border border-[#D7D5CE] bg-white dark:divide-[#262B27] dark:border-[#262B27] dark:bg-[#181B19]">
            <div className="p-3.5">
              <p className="text-xs text-[#646A63] dark:text-[#98A096]">หมุดปฏิบัติการ</p>
              <p className="font-mono-data mt-0.5 text-xl font-semibold text-[#171917] dark:text-[#EAEBE6]">
                {activePlan.markers.length}
              </p>
            </div>
            <div className="p-3.5">
              <p className="text-xs text-[#646A63] dark:text-[#98A096]">ระยะทางรวมเส้นทาง</p>
              <p className="font-mono-data mt-0.5 text-xl font-semibold text-[#B87A14] dark:text-[#D99B26]">
                {formatDistance(totalPlanDistance)}
              </p>
            </div>
          </div>

          {/* Selected Marker Editor (ideal for Redmi Pad 2 stylus/touch) */}
          {selectedMarker && (
            <section className="space-y-3 rounded-lg border border-[#D99B26] bg-white p-4 dark:bg-[#181B19]">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#171917] dark:text-[#EAEBE6]">
                  แก้ไขหมุดที่เลือก
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedMarkerId(null)}
                  aria-label="ปิดหน้าต่างแก้ไขหมุด"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#788076] hover:text-[#171917] dark:hover:text-[#EAEBE6]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div>
                <label htmlFor="mk-label" className="mb-1 block text-xs text-[#646A63] dark:text-[#98A096]">
                  นามเรียกขาน / ชื่อจุด
                </label>
                <input
                  id="mk-label"
                  type="text"
                  value={selectedMarker.label}
                  onChange={(e) =>
                    handleUpdateMarkerField(selectedMarker.id, { label: e.target.value })
                  }
                  className="min-h-[40px] w-full rounded-md border border-[#CFCDBB] bg-[#F8F7F3] px-3 text-sm text-[#171917] focus:border-[#D99B26] focus:outline-none dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
                />
              </div>

              <div>
                <label htmlFor="mk-notes" className="mb-1 block text-xs text-[#646A63] dark:text-[#98A096]">
                  หมายเหตุหน้างาน
                </label>
                <textarea
                  id="mk-notes"
                  rows={2}
                  value={selectedMarker.notes}
                  onChange={(e) =>
                    handleUpdateMarkerField(selectedMarker.id, { notes: e.target.value })
                  }
                  placeholder="เช่น ประตูเหล็กเปิดด้านใน, แสงสว่างน้อย"
                  className="w-full rounded-md border border-[#CFCDBB] bg-[#F8F7F3] p-2.5 text-sm text-[#171917] placeholder:text-[#788076] focus:border-[#D99B26] focus:outline-none dark:border-[#2F3530] dark:bg-[#111312] dark:text-[#EAEBE6]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleCopyCoords(formatCoords(selectedMarker.position))}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded border border-[#CFCDBB] px-2.5 font-mono-data dark:border-[#2F3530]"
                >
                  {copiedId === formatCoords(selectedMarker.position) ? (
                    <Check className="h-3.5 w-3.5 text-[#6BBF7E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {formatCoords(selectedMarker.position)}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteMarker(selectedMarker.id)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded border border-[#C95848]/40 px-2.5 font-medium text-[#A93C2C] hover:bg-[#C95848]/10 dark:text-[#E27464]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ลบหมุด
                </button>
              </div>
            </section>
          )}

          {/* Layer Inventory List */}
          <section className="space-y-3 rounded-lg border border-[#D7D5CE] bg-white p-4 dark:border-[#262B27] dark:bg-[#181B19]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#171917] dark:text-[#EAEBE6]">
                รายการในแผน ({totalElements})
              </h2>
              {totalElements > 0 && (
                confirmClearPlan ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleClearActivePlan}
                      className="min-h-[32px] cursor-pointer rounded bg-[#C95848] px-2.5 text-xs font-semibold text-white"
                    >
                      ยืนยันล้าง
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearPlan(false)}
                      className="min-h-[32px] cursor-pointer rounded border border-[#CFCDBB] px-2 text-xs dark:border-[#2F3530]"
                    >
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearPlan(true)}
                    className="cursor-pointer text-xs text-[#A93C2C] hover:underline dark:text-[#E27464]"
                  >
                    ล้างแผนนี้
                  </button>
                )
              )}
            </div>

            {totalElements === 0 ? (
              <p className="py-6 text-center text-xs leading-relaxed text-[#646A63] dark:text-[#98A096]">
                ยังไม่มีหมุดหรือเส้นในแผนนี้<br />
                เลือกเครื่องมือด้านบนแล้วแตะบนแผนที่เพื่อเริ่มวางแผน
              </p>
            ) : (
              <div className="scrollbar-thin max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {activePlan.markers.map((mk) => {
                  const meta = MARKER_TYPE_META[mk.type];
                  return (
                    <div
                      key={mk.id}
                      className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 ${
                        selectedMarkerId === mk.id
                          ? 'border-[#D99B26] bg-[#D99B26]/10'
                          : 'border-[#E2E0D8] dark:border-[#262B27]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMarkerId(mk.id);
                          handleJumpTo(mk.position, 18);
                        }}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: meta.bg, color: meta.text }}
                        >
                          {meta.shortLabel}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#171917] dark:text-[#EAEBE6]">
                            {mk.label}
                          </div>
                          <div className="font-mono-data truncate text-[11px] text-[#646A63] dark:text-[#98A096]">
                            {formatCoords(mk.position)}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMarker(mk.id)}
                        aria-label={`ลบหมุด ${mk.label}`}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-[#8C928A] hover:text-[#C95848]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}

                {activePlan.paths.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-[#E2E0D8] px-3 py-2 dark:border-[#262B27]"
                  >
                    <button
                      type="button"
                      onClick={() => p.points[0] && handleJumpTo(p.points[0], 17)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate text-sm font-medium text-[#171917] dark:text-[#EAEBE6]">
                        {p.label}
                      </div>
                      <div className="font-mono-data text-[11px] text-[#646A63] dark:text-[#98A096]">
                        {p.kind === 'evac' ? 'เส้นอพยพ' : 'แนวเข้าตี'} · {formatDistance(calculatePolylineLengthMeters(p.points))}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlan({
                          ...activePlan,
                          updatedAt: new Date().toISOString(),
                          paths: activePlan.paths.filter((x) => x.id !== p.id),
                        })
                      }
                      aria-label={`ลบเส้นทาง ${p.label}`}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-[#8C928A] hover:text-[#C95848]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {activePlan.zones.map((z) => (
                  <div
                    key={z.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-[#E2E0D8] px-3 py-2 dark:border-[#262B27]"
                  >
                    <button
                      type="button"
                      onClick={() => z.points[0] && handleJumpTo(z.points[0], 17)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate text-sm font-medium text-[#171917] dark:text-[#EAEBE6]">
                        {z.label}
                      </div>
                      <div className="font-mono-data text-[11px] text-[#646A63] dark:text-[#98A096]">
                        พื้นที่ {formatArea(calculatePolygonAreaSqM(z.points))}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlan({
                          ...activePlan,
                          updatedAt: new Date().toISOString(),
                          zones: activePlan.zones.filter((x) => x.id !== z.id),
                        })
                      }
                      aria-label={`ลบโซน ${z.label}`}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-[#8C928A] hover:text-[#C95848]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {activePlan.circles.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-[#E2E0D8] px-3 py-2 dark:border-[#262B27]"
                  >
                    <button
                      type="button"
                      onClick={() => handleJumpTo(c.center, 16)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate text-sm font-medium text-[#171917] dark:text-[#EAEBE6]">
                        {c.label}
                      </div>
                      <div className="font-mono-data text-[11px] text-[#646A63] dark:text-[#98A096]">
                        รัศมี {c.radiusMeters} ม. · {c.kind === 'inner' ? 'โซนใน' : 'วงนอก'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlan({
                          ...activePlan,
                          updatedAt: new Date().toISOString(),
                          circles: activePlan.circles.filter((x) => x.id !== c.id),
                        })
                      }
                      aria-label={`ลบวงรัศมี ${c.label}`}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-[#8C928A] hover:text-[#C95848]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {plans.length > 1 && (
              <div className="border-t border-[#E2E0D8] pt-3 dark:border-[#262B27]">
                <button
                  type="button"
                  onClick={() => onDeletePlan(activePlan.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#A93C2C] hover:underline dark:text-[#E27464]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ลบแผน &ldquo;{activePlan.name}&rdquo;
                </button>
              </div>
            )}
          </section>

          {/* Compliance / Intended Use Notice */}
          <p className="text-[11px] leading-relaxed text-[#646A63] dark:text-[#8E968C]">
            หมายเหตุการใช้งาน: เครื่องมือแผนที่นี้ใช้สำหรับฝึกซ้อม วางแผนจำลอง และสรุปภารกิจทั่วไปเท่านั้น ไม่ใช่ระบบสั่งการฉุกเฉินหลัก
          </p>
        </aside>
      </div>
    </div>
  );
}
