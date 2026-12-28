import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, X } from 'lucide-react';
import { SmartImage } from '../ui/SmartImage';

export interface DirectoryMapItem {
  id: string;
  name: string;
  kind: 'Club' | 'Coach' | 'Boutique';
  pinLabel: string;
  city: string;
  country: string;
  region: string;
  priceLabel: string;
  image: string;
  lat: number;
  lng: number;
  actionLabel: string;
  onOpen: () => void;
}

interface DirectoryMapProps {
  items: DirectoryMapItem[];
  activeId: string | null;
  hoveredId: string | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  lang: 'fr' | 'en';
}

const AFRICA_CENTER: [number, number] = [4.0, 15.0];
const AFRICA_ZOOM = 3;

function buildPinIcon(label: string, kind: DirectoryMapItem['kind'], isHighlighted: boolean) {
  const bg = isHighlighted
    ? '#B33F0B'
    : kind === 'Coach'
    ? '#165335'
    : kind === 'Boutique'
    ? '#37473E'
    : '#092817';
  const scale = isHighlighted ? 'scale(1.12)' : 'scale(1)';
  const shadow = isHighlighted
    ? '0 8px 20px -4px rgba(179,63,11,0.55)'
    : '0 4px 12px -2px rgba(9,40,23,0.35)';
  const zIndex = isHighlighted ? 'z-index:500;' : '';

  return L.divIcon({
    className: 'africgolf-leaflet-pin',
    html: `
      <div style="
        ${zIndex}
        display:inline-flex;
        align-items:center;
        justify-content:center;
        white-space:nowrap;
        padding:5px 10px;
        border-radius:9999px;
        background:${bg};
        color:#FFFFFF;
        font-family:'Plus Jakarta Sans',system-ui,sans-serif;
        font-size:11px;
        font-weight:700;
        line-height:1;
        border:2px solid #FFFFFF;
        box-shadow:${shadow};
        transform:${scale} translate(-50%,-100%);
        transition:transform 150ms ease, background 150ms ease;
        cursor:pointer;
      ">${label}</div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function DirectoryMap({
  items,
  activeId,
  hoveredId,
  onSelect,
  onHover,
  lang,
}: DirectoryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Record<string, L.Marker>>({});
  const fittedKeyRef = useRef<string>('');

  // Initialisation unique de la carte OpenStreetMap (CARTO Voyager — tuiles claires sans clé API)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: AFRICA_CENTER,
      zoom: AFRICA_ZOOM,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>',
      maxZoom: 18,
      subdomains: 'abcd',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    map.on('click', () => onSelect(null));

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markerMapRef.current = {};
    };
  }, [onSelect]);

  // Synchronisation des repères avec la liste filtrée
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerMapRef.current = {};

    items.forEach((item) => {
      const isHighlighted = item.id === activeId || item.id === hoveredId;
      const marker = L.marker([item.lat, item.lng], {
        icon: buildPinIcon(item.pinLabel, item.kind, isHighlighted),
        zIndexOffset: isHighlighted ? 1000 : 0,
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelect(item.id);
      });
      marker.on('mouseover', () => onHover(item.id));
      marker.on('mouseout', () => onHover(null));

      marker.addTo(layer);
      markerMapRef.current[item.id] = marker;
    });

    const fitKey = items.map((i) => i.id).sort().join('|');
    if (items.length > 0 && fitKey !== fittedKeyRef.current) {
      fittedKeyRef.current = fitKey;
      const bounds = L.latLngBounds(items.map((i) => [i.lat, i.lng] as [number, number]));
      if (items.length === 1) {
        map.setView([items[0].lat, items[0].lng], 11, { animate: true });
      } else {
        map.fitBounds(bounds, { padding: [52, 52], maxZoom: 11, animate: true });
      }
    }
  }, [items, activeId, hoveredId, onSelect, onHover]);

  // Centrage doux quand un établissement est sélectionné
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeId) return;
    const item = items.find((i) => i.id === activeId);
    if (!item) return;
    const currentZoom = map.getZoom();
    map.panTo([item.lat, item.lng], { animate: true, duration: 0.45 });
    if (currentZoom < 5) {
      map.setZoom(6, { animate: true });
    }
  }, [activeId, items]);

  const handleResetBounds = () => {
    const map = mapRef.current;
    if (!map) return;
    onSelect(null);
    if (items.length > 0) {
      const bounds = L.latLngBounds(items.map((i) => [i.lat, i.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [52, 52], maxZoom: 11, animate: true });
    } else {
      map.setView(AFRICA_CENTER, AFRICA_ZOOM, { animate: true });
    }
  };

  const activeItem = items.find((i) => i.id === activeId) || null;

  return (
    <div className="relative w-full h-full bg-[#E7EFE9] overflow-hidden">
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Barre flottante haute façon Listeo */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-[450] flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 bg-white/95 backdrop-blur-md border border-[#DCE5DD] shadow-sm rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#092817]">
          <MapPin className="h-3.5 w-3.5 text-[#B33F0B]" aria-hidden="true" />
          <span className="tabular-nums">
            {items.length} {lang === 'en' ? 'results on map' : 'adresses sur la carte'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleResetBounds}
          className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#DCE5DD] hover:border-[#092817] shadow-sm rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#092817] cursor-pointer transition-colors"
        >
          <LocateFixed className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
          <span>{lang === 'en' ? 'Fit all' : 'Recentrer'}</span>
        </button>
      </div>

      {/* Carte d'aperçu flottante au clic sur un repère */}
      {activeItem && (
        <div className="absolute bottom-4 left-4 right-14 sm:right-auto sm:w-[330px] z-[460] bg-white rounded-2xl border border-[#DCE5DD] shadow-xl overflow-hidden flex items-stretch">
          <button
            type="button"
            onClick={activeItem.onOpen}
            className="w-28 shrink-0 bg-[#F2F6F3] overflow-hidden cursor-pointer"
          >
            <SmartImage
              src={activeItem.image}
              alt={activeItem.name}
              containerClassName="w-full h-full min-h-[108px]"
              className="w-full h-full object-cover"
            />
          </button>
          <div className="p-3.5 flex-1 min-w-0 flex flex-col justify-between gap-2 relative">
            <button
              type="button"
              onClick={() => onSelect(null)}
              aria-label={lang === 'en' ? 'Close preview' : 'Fermer'}
              className="absolute top-2 right-2 h-6 w-6 rounded-full hover:bg-[#F2F6F3] flex items-center justify-center text-[#55665C] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <div className="pr-5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B33F0B]">
                {activeItem.kind} · {activeItem.city}
              </p>
              <h3 className="text-[14px] font-extrabold text-[#092817] leading-snug line-clamp-2 mt-0.5">
                {activeItem.name}
              </h3>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-semibold text-[#37473E] truncate">
                {activeItem.priceLabel}
              </span>
              <button
                type="button"
                onClick={activeItem.onOpen}
                className="min-h-[28px] px-3 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
              >
                {activeItem.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
