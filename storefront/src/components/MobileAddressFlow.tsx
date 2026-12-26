import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Briefcase,
  Check,
  ChevronRight,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
  Home,
} from 'lucide-react'
import type { RegionPreset } from '../i18n'

export type DeliveryAddress = {
  id: string
  label: 'HOME' | 'WORK' | 'OTHER'
  recipientName: string
  phone: string
  houseNo: string
  streetArea: string
  city: string
  state: string
  pincode: string
  country: string
  fullLine: string
  lat: number
  lng: number
}

const STORAGE_ADDRESSES_KEY = 'autozpro_delivery_addresses_v1'
const STORAGE_SELECTED_ID_KEY = 'autozpro_selected_address_id_v1'

const FALLBACK_PLACES: Array<{
  title: string
  subtitle: string
  city: string
  state: string
  pincode: string
  country: string
  lat: number
  lng: number
}> = [
  {
    title: 'House near Madarat, Baruipur',
    subtitle: 'Kolkata South, West Bengal 700144, India',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700144',
    country: 'India',
    lat: 22.3654,
    lng: 88.4316,
  },
  {
    title: 'Salt Lake Sector V, Electronic Complex',
    subtitle: 'Bidhannagar, Kolkata, West Bengal 700091, India',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700091',
    country: 'India',
    lat: 22.5735,
    lng: 88.4331,
  },
  {
    title: 'Connaught Place, Rajiv Chowk',
    subtitle: 'New Delhi, Delhi 110001, India',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    country: 'India',
    lat: 28.6315,
    lng: 77.2167,
  },
  {
    title: 'Bandra Kurla Complex, G Block',
    subtitle: 'Mumbai, Maharashtra 400051, India',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400051',
    country: 'India',
    lat: 19.0653,
    lng: 72.8676,
  },
  {
    title: 'Indiranagar 100 Feet Road',
    subtitle: 'Bengaluru, Karnataka 560038, India',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    country: 'India',
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    title: 'Waterloo Technology Park, King St N',
    subtitle: 'Waterloo, ON N2J 2W8, Canada',
    city: 'Waterloo',
    state: 'Ontario',
    pincode: 'N2J 2W8',
    country: 'Canada',
    lat: 43.4643,
    lng: -80.5204,
  },
]

export function getDefaultAddresses(region: RegionPreset): DeliveryAddress[] {
  return [
    {
      id: 'addr-default-home',
      label: 'HOME',
      recipientName: 'Aryan Gupta',
      phone: '+91 98300 41200',
      houseNo: 'House 14B',
      streetArea: 'Near Madarat Market Road',
      city: region.countryCode === 'IN' ? 'Kolkata' : region.countryName,
      state: region.countryCode === 'IN' ? 'West Bengal' : '',
      pincode: region.countryCode === 'IN' ? '700144' : '10001',
      country: region.countryName,
      fullLine:
        region.countryCode === 'IN'
          ? 'House 14B, Near Madarat Market Road, Kolkata 700144'
          : `${region.countryName} · Direct Factory Hub`,
      lat: region.countryCode === 'IN' ? 22.3654 : 43.4643,
      lng: region.countryCode === 'IN' ? 88.4316 : -80.5204,
    },
  ]
}

export function loadSavedAddresses(region: RegionPreset): DeliveryAddress[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_ADDRESSES_KEY)
    if (!raw) return getDefaultAddresses(region)
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // ignore storage errors
  }
  return getDefaultAddresses(region)
}

export function saveAddressesToStorage(list: DeliveryAddress[], selectedId: string) {
  try {
    window.localStorage.setItem(STORAGE_ADDRESSES_KEY, JSON.stringify(list))
    window.localStorage.setItem(STORAGE_SELECTED_ID_KEY, selectedId)
  } catch {
    // ignore
  }
}

export function loadSelectedAddressId(): string {
  try {
    return window.localStorage.getItem(STORAGE_SELECTED_ID_KEY) || 'addr-default-home'
  } catch {
    return 'addr-default-home'
  }
}

async function reverseGeocodeCoords(lat: number, lng: number, fallbackCountry: string) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
      { headers: { Accept: 'application/json' } },
    )
    if (res.ok) {
      const data = (await res.json()) as {
        display_name?: string
        address?: {
          house_number?: string
          road?: string
          suburb?: string
          neighbourhood?: string
          city?: string
          town?: string
          village?: string
          state?: string
          postcode?: string
          country?: string
        }
      }
      const a = data.address || {}
      const city = a.city || a.town || a.village || a.suburb || 'Current Location'
      const streetArea =
        [a.house_number, a.road, a.neighbourhood || a.suburb].filter(Boolean).join(', ') ||
        data.display_name?.split(',').slice(0, 2).join(', ') ||
        city
      const fullLine =
        data.display_name || [streetArea, city, a.state, a.postcode].filter(Boolean).join(', ')
      return {
        houseNo: a.house_number || '',
        streetArea,
        city,
        state: a.state || '',
        pincode: a.postcode || '',
        country: a.country || fallbackCountry,
        fullLine,
        lat,
        lng,
      }
    }
  } catch {
    // ignore reverse geocode network error
  }
  return {
    houseNo: '',
    streetArea: `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    city: fallbackCountry,
    state: '',
    pincode: '',
    country: fallbackCountry,
    fullLine: `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)}), ${fallbackCountry}`,
    lat,
    lng,
  }
}

function getBrowserCoords(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation unavailable'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 },
    )
  })
}

const TILE_SIZE = 256

function lngToWorldX(lng: number, zoom: number) {
  return ((lng + 180) / 360) * Math.pow(2, zoom) * TILE_SIZE
}

function latToWorldY(lat: number, zoom: number) {
  const clamped = Math.max(-85.0511, Math.min(85.0511, lat))
  const rad = (clamped * Math.PI) / 180
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom) *
    TILE_SIZE
  )
}

function worldPixelToLatLng(px: number, py: number, zoom: number) {
  const worldSpan = Math.pow(2, zoom) * TILE_SIZE
  const lng = (px / worldSpan) * 360 - 180
  const n = Math.PI - (2 * Math.PI * py) / worldSpan
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
  return {
    lat: Math.max(-85.0511, Math.min(85.0511, lat)),
    lng: ((((lng + 180) % 360) + 360) % 360) - 180,
  }
}

type InteractiveDeliveryMapProps = {
  lat: number
  lng: number
  detecting: boolean
  geoError: string | null
  onMovePin: (lat: number, lng: number) => void
  onLocateMe: () => void
}

function InteractiveDeliveryMap({
  lat,
  lng,
  detecting,
  geoError,
  onMovePin,
  onLocateMe,
}: InteractiveDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 390, height: 420 })
  const [zoom, setZoom] = useState(16)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const pointerStateRef = useRef<{
    id: number
    startX: number
    startY: number
    dx: number
    dy: number
  } | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height })
      }
    }
    updateSize()
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize)
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const worldCount = Math.pow(2, zoom)
  const centerWorldX = lngToWorldX(lng, zoom) - dragOffset.x
  const centerWorldY = latToWorldY(lat, zoom) - dragOffset.y
  const topLeftX = centerWorldX - size.width / 2
  const topLeftY = centerWorldY - size.height / 2

  const startTx = Math.floor(topLeftX / TILE_SIZE)
  const endTx = Math.floor((topLeftX + size.width) / TILE_SIZE)
  const startTy = Math.max(0, Math.floor(topLeftY / TILE_SIZE))
  const endTy = Math.min(worldCount - 1, Math.floor((topLeftY + size.height) / TILE_SIZE))

  const tiles: Array<{ key: string; url: string; fallbackUrl: string; left: number; top: number }> = []
  for (let tx = startTx; tx <= endTx; tx++) {
    const wrappedX = ((tx % worldCount) + worldCount) % worldCount
    for (let ty = startTy; ty <= endTy; ty++) {
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${wrappedX}`,
        fallbackUrl: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
        left: tx * TILE_SIZE - topLeftX,
        top: ty * TILE_SIZE - topLeftY,
      })
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointerStateRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
    }
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current
    if (!st || st.id !== e.pointerId) return
    const dx = e.clientX - st.startX
    const dy = e.clientY - st.startY
    st.dx = dx
    st.dy = dy
    setDragOffset({ x: dx, y: dy })
  }

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const st = pointerStateRef.current
    if (!st || st.id !== e.pointerId) return
    pointerStateRef.current = null
    setIsDragging(false)
    setDragOffset({ x: 0, y: 0 })
    if (cancelled) return

    const movedDist = Math.hypot(st.dx, st.dy)
    if (movedDist >= 6) {
      const next = worldPixelToLatLng(
        lngToWorldX(lng, zoom) - st.dx,
        latToWorldY(lat, zoom) - st.dy,
        zoom,
      )
      onMovePin(next.lat, next.lng)
      return
    }

    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top
    const next = worldPixelToLatLng(
      lngToWorldX(lng, zoom) - size.width / 2 + clickX,
      latToWorldY(lat, zoom) - size.height / 2 + clickY,
      zoom,
    )
    onMovePin(next.lat, next.lng)
  }

  return (
    <div
      ref={containerRef}
      className={`mwire-aa-map-box ${isDragging ? 'is-dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      role="application"
      aria-label="Interactive delivery location map — drag or tap to move pin"
    >
      <div className="mwire-aa-tiles-layer" aria-hidden="true">
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.url}
            alt=""
            className="mwire-aa-map-tile"
            style={{ transform: `translate3d(${tile.left}px, ${tile.top}px, 0)` }}
            draggable={false}
            onError={(e) => {
              const img = e.currentTarget
              if (img.dataset.fallbackApplied) return
              img.dataset.fallbackApplied = '1'
              img.src = tile.fallbackUrl
            }}
          />
        ))}
      </div>

      {/* Centered Google Maps style Pin Marker */}
      <div className={`mwire-aa-center-pin ${isDragging ? 'is-lifted' : ''}`} aria-hidden="true">
        <div className="mwire-aa-pin-bubble">Delivering here</div>
        <svg className="mwire-aa-pin-svg" viewBox="0 0 36 46" fill="none">
          <path
            d="M18 1C8.61 1 1 8.61 1 18c0 12.1 15.2 26.2 16.05 26.97a1.4 1.4 0 0 0 1.9 0C19.8 44.2 35 30.1 35 18 35 8.61 27.39 1 18 1z"
            fill="#EA4335"
            stroke="#B31412"
            strokeWidth="1.4"
          />
          <circle cx="18" cy="17.5" r="6" fill="#FFFFFF" />
        </svg>
        <span className="mwire-aa-pin-shadow" />
      </div>

      {/* Zoom & Locate Controls */}
      <div className="mwire-aa-map-controls">
        <div className="mwire-aa-zoom-stack">
          <button
            type="button"
            className="mwire-aa-zoom-btn"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(18, z + 1))}
          >
            +
          </button>
          <button
            type="button"
            className="mwire-aa-zoom-btn"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(4, z - 1))}
          >
            −
          </button>
        </div>
        <button
          type="button"
          className="mwire-aa-recenter"
          onClick={onLocateMe}
          aria-label="Detect current GPS location"
        >
          <LocateFixed size={16} />
          <span>{detecting ? 'Locating...' : 'Locate Me'}</span>
        </button>
      </div>

      {geoError && <span className="mwire-aa-map-note">{geoError}</span>}
    </div>
  )
}

type PlaceSuggestion = {
  id: string
  title: string
  subtitle: string
  streetArea: string
  city: string
  state: string
  pincode: string
  country: string
  lat: number
  lng: number
}

type MobileAddressModalProps = {
  open: boolean
  region: RegionPreset
  addresses: DeliveryAddress[]
  selectedId: string
  onClose: () => void
  onSelectAddress: (id: string) => void
  onDeleteAddress: (id: string) => void
  onSaveDetectedAddress: (addr: DeliveryAddress) => void
  onStartAddFlow: (mode: 'current' | 'away') => void
}

export function MobileAddressModal({
  open,
  region,
  addresses,
  selectedId,
  onClose,
  onSelectAddress,
  onDeleteAddress,
  onSaveDetectedAddress,
  onStartAddFlow,
}: MobileAddressModalProps) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const [addrSearch, setAddrSearch] = useState('')
  const [detecting, setDetecting] = useState(false)
  const [geoNotice, setGeoNotice] = useState<string | null>(null)
  const [choiceOpen, setChoiceOpen] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setChoiceOpen(false)
      setGeoNotice(null)
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true))
      })
      return () => window.cancelAnimationFrame(raf)
    }
    setVisible(false)
    setChoiceOpen(false)
    const timer = window.setTimeout(() => setMounted(false), 480)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (choiceOpen) setChoiceOpen(false)
        else onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [mounted, choiceOpen, onClose])

  const filteredAddresses = useMemo(() => {
    const q = addrSearch.trim().toLowerCase()
    if (!q) return addresses
    return addresses.filter((a) =>
      `${a.label} ${a.recipientName} ${a.fullLine} ${a.city} ${a.pincode}`.toLowerCase().includes(q),
    )
  }, [addrSearch, addresses])

  const handleUseCurrentLocation = async () => {
    setGeoNotice(null)
    setDetecting(true)
    try {
      const coords = await getBrowserCoords()
      const rev = await reverseGeocodeCoords(coords.lat, coords.lng, region.countryName)
      const newAddr: DeliveryAddress = {
        id: `addr-gps-${Date.now()}`,
        label: 'HOME',
        recipientName: 'Current Location',
        phone: '',
        houseNo: rev.houseNo,
        streetArea: rev.streetArea,
        city: rev.city,
        state: rev.state,
        pincode: rev.pincode,
        country: rev.country,
        fullLine: rev.fullLine,
        lat: rev.lat,
        lng: rev.lng,
      }
      onSaveDetectedAddress(newAddr)
      onClose()
    } catch {
      setGeoNotice('Allow location permission in browser settings or tap Add New.')
    } finally {
      setDetecting(false)
    }
  }

  if (!mounted) return null

  return (
    <div
      className={`mwire-locale-backdrop ${visible ? 'is-open' : ''}`}
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose()
      }}
    >
      <div
        className={`mwire-locale-sheet mwire-addr-sheet ${visible ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Select Delivery Address"
      >
        <div className="mwire-locale-handle" aria-hidden="true" />
        <div className="mwire-locale-top">
          <div className="mwire-locale-title">
            <MapPin size={18} />
            <h3>Select Delivery Address</h3>
          </div>
          <button type="button" className="mwire-locale-close" aria-label="Close" onClick={onClose}>
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>

        {/* 20px Curved Top Searchbar */}
        <div className="mwire-addr-searchbar">
          <Search size={16} className="mwire-addr-search-ico" />
          <input
            type="search"
            placeholder="Search saved address, area or pincode..."
            value={addrSearch}
            onChange={(e) => setAddrSearch(e.target.value)}
          />
          {addrSearch && (
            <button
              type="button"
              className="mwire-search-aux"
              aria-label="Clear filter"
              onClick={() => setAddrSearch('')}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Use My Current Location & Add New Buttons */}
        <div className="mwire-addr-actions-row">
          <button
            type="button"
            className="mwire-addr-gps-btn"
            disabled={detecting}
            onClick={handleUseCurrentLocation}
          >
            <LocateFixed size={15} />
            <span>{detecting ? 'Detecting GPS...' : 'Use my current location'}</span>
          </button>
          <button
            type="button"
            className="mwire-addr-add-btn"
            onClick={() => setChoiceOpen(true)}
          >
            <Plus size={15} />
            <span>Add New</span>
          </button>
        </div>

        {geoNotice && <p className="mwire-addr-notice">{geoNotice}</p>}

        {/* Saved Addresses */}
        <div className="mwire-addr-saved-head">
          <span>Saved Addresses ({filteredAddresses.length})</span>
        </div>
        <div className="mwire-addr-saved-list">
          {filteredAddresses.length === 0 ? (
            <p className="mwire-addr-empty">No saved addresses match your search.</p>
          ) : (
            filteredAddresses.map((item) => {
              const active = item.id === selectedId
              return (
                <div key={item.id} className={`mwire-addr-card ${active ? 'is-selected' : ''}`}>
                  <button
                    type="button"
                    className="mwire-addr-card-main"
                    onClick={() => {
                      onSelectAddress(item.id)
                      onClose()
                    }}
                  >
                    <span className="mwire-addr-badge">
                      {item.label === 'WORK' ? <Briefcase size={12} /> : <Home size={12} />}
                      {item.label}
                    </span>
                    <strong>{item.recipientName || item.city}</strong>
                    <p>{item.fullLine}</p>
                    {item.phone && <small>{item.phone}</small>}
                  </button>
                  <div className="mwire-addr-card-ops">
                    {active && (
                      <span className="mwire-addr-check">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                    {addresses.length > 1 && (
                      <button
                        type="button"
                        className="mwire-addr-del"
                        aria-label={`Delete ${item.fullLine}`}
                        onClick={() => onDeleteAddress(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Choice Modal: "Where do you want us to deliver the order?" */}
        {choiceOpen && (
          <div
            className="mwire-choice-overlay"
            onMouseDown={(e) => {
              if (e.currentTarget === e.target) setChoiceOpen(false)
            }}
          >
            <div
              className="mwire-choice-card"
              role="dialog"
              aria-modal="true"
              aria-label="Choose delivery location mode"
            >
              <div className="mwire-locale-handle" aria-hidden="true" />
              <button
                type="button"
                className="mwire-locale-close mwire-choice-x"
                aria-label="Close choice"
                onClick={() => setChoiceOpen(false)}
              >
                <X size={18} />
              </button>
              <span className="mwire-choice-ico">
                <MapPin size={22} />
              </span>
              <h4>Where do you want us to deliver the order?</h4>
              <p>Choose your current GPS position or search any delivery area.</p>
              <div className="mwire-choice-btns">
                <button
                  type="button"
                  className="mwire-choice-primary"
                  onClick={() => {
                    setChoiceOpen(false)
                    onClose()
                    onStartAddFlow('current')
                  }}
                >
                  <LocateFixed size={16} />
                  <span>Use current location</span>
                </button>
                <button
                  type="button"
                  className="mwire-choice-secondary"
                  onClick={() => {
                    setChoiceOpen(false)
                    onClose()
                    onStartAddFlow('away')
                  }}
                >
                  <Search size={16} />
                  <span>Away from my location</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

type MobileAddAddressPageProps = {
  region: RegionPreset
  initialMode: 'current' | 'away'
  onBack: () => void
  onSaveNewAddress: (addr: DeliveryAddress) => void
}

export function MobileAddAddressPage({
  region,
  initialMode,
  onBack,
  onSaveNewAddress,
}: MobileAddAddressPageProps) {
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [stage, setStage] = useState<'search' | 'map'>(initialMode === 'away' ? 'search' : 'map')
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([])
  const [searchingPlaces, setSearchingPlaces] = useState(false)
  const [detecting, setDetecting] = useState(initialMode === 'current')
  const [geoError, setGeoError] = useState<string | null>(null)

  const defaultLat = region.countryCode === 'IN' ? 22.3654 : 43.4643
  const defaultLng = region.countryCode === 'IN' ? 88.4316 : -80.5204
  const [pinned, setPinned] = useState<{
    lat: number
    lng: number
    streetArea: string
    city: string
    state: string
    pincode: string
    country: string
    fullLine: string
  }>({
    lat: defaultLat,
    lng: defaultLng,
    streetArea: 'Near Madarat Road',
    city: region.countryCode === 'IN' ? 'Kolkata' : region.countryName,
    state: region.countryCode === 'IN' ? 'West Bengal' : '',
    pincode: region.countryCode === 'IN' ? '700144' : '',
    country: region.countryName,
    fullLine:
      region.countryCode === 'IN'
        ? 'Near Madarat Road, Kolkata, West Bengal 700144'
        : `${region.countryName} · Primary Delivery Pin`,
  })

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [recipientName, setRecipientName] = useState('')
  const [phone, setPhone] = useState('')
  const [houseNo, setHouseNo] = useState('')
  const [landmark, setLandmark] = useState('')
  const [addrLabel, setAddrLabel] = useState<'HOME' | 'WORK' | 'OTHER'>('HOME')

  const detectCurrentOnPage = async () => {
    setGeoError(null)
    setDetecting(true)
    try {
      const coords = await getBrowserCoords()
      const rev = await reverseGeocodeCoords(coords.lat, coords.lng, region.countryName)
      setPinned({
        lat: rev.lat,
        lng: rev.lng,
        streetArea: rev.streetArea,
        city: rev.city,
        state: rev.state,
        pincode: rev.pincode,
        country: rev.country,
        fullLine: rev.fullLine,
      })
      setStage('map')
    } catch {
      setGeoError('Could not read live GPS — showing map & search fallback.')
      setStage('map')
    } finally {
      setDetecting(false)
    }
  }

  useEffect(() => {
    setStage(initialMode === 'away' ? 'search' : 'map')
    if (initialMode === 'away') {
      const raf = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus()
      })
      return () => window.cancelAnimationFrame(raf)
    } else {
      detectCurrentOnPage()
    }
  }, [initialMode])

  // Live OpenStreetMap Nominatim autocomplete + offline fallback matches
  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setSuggestions([])
      setSearchingPlaces(false)
      return
    }

    const offlineMatches: PlaceSuggestion[] = FALLBACK_PLACES.filter((p) =>
      `${p.title} ${p.subtitle} ${p.pincode} ${p.city} ${p.country}`.toLowerCase().includes(q.toLowerCase()),
    ).map((p, idx) => ({
      id: `local-${idx}-${p.pincode}`,
      title: p.title,
      subtitle: p.subtitle,
      streetArea: p.title,
      city: p.city,
      state: p.state,
      pincode: p.pincode,
      country: p.country,
      lat: p.lat,
      lng: p.lng,
    }))

    setSuggestions(offlineMatches)

    let cancelled = false
    setSearchingPlaces(true)
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`,
          { headers: { Accept: 'application/json' } },
        )
        if (!res.ok || cancelled) {
          setSearchingPlaces(false)
          return
        }
        const rows = (await res.json()) as Array<{
          place_id: number
          lat: string
          lon: string
          display_name: string
          name?: string
          address?: {
            road?: string
            suburb?: string
            neighbourhood?: string
            city?: string
            town?: string
            village?: string
            state?: string
            postcode?: string
            country?: string
          }
        }>
        if (cancelled) return
        const mapped: PlaceSuggestion[] = rows.map((r) => {
          const a = r.address || {}
          const city = a.city || a.town || a.village || a.suburb || r.name || q
          const parts = r.display_name.split(',')
          return {
            id: `osm-${r.place_id}`,
            title: r.name || parts[0]?.trim() || city,
            subtitle: r.display_name,
            streetArea: [a.road, a.neighbourhood || a.suburb].filter(Boolean).join(', ') || parts.slice(0, 2).join(', '),
            city,
            state: a.state || '',
            pincode: a.postcode || '',
            country: a.country || region.countryName,
            lat: Number.parseFloat(r.lat),
            lng: Number.parseFloat(r.lon),
          }
        })
        setSuggestions(mapped.length > 0 ? mapped : offlineMatches)
      } catch {
        // keep offline matches cleanly
      } finally {
        if (!cancelled) setSearchingPlaces(false)
      }
    }, 280)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query, region.countryName])

  const handleSelectSuggestion = (s: PlaceSuggestion) => {
    setPinned({
      lat: s.lat,
      lng: s.lng,
      streetArea: s.streetArea || s.title,
      city: s.city,
      state: s.state,
      pincode: s.pincode,
      country: s.country,
      fullLine: s.subtitle || `${s.title}, ${s.city}`,
    })
    setQuery(s.title)
    setStage('map')
    searchInputRef.current?.blur()
  }

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const lineParts = [
      houseNo.trim(),
      pinned.streetArea,
      landmark.trim() ? `Near ${landmark.trim()}` : '',
      pinned.city,
      pinned.state,
      pinned.pincode,
    ].filter(Boolean)
    const created: DeliveryAddress = {
      id: `addr-${Date.now()}`,
      label: addrLabel,
      recipientName: recipientName.trim() || 'Receiver',
      phone: phone.trim(),
      houseNo: houseNo.trim(),
      streetArea: pinned.streetArea,
      city: pinned.city,
      state: pinned.state,
      pincode: pinned.pincode,
      country: pinned.country,
      fullLine: lineParts.join(', ') || pinned.fullLine,
      lat: pinned.lat,
      lng: pinned.lng,
    }
    onSaveNewAddress(created)
  }

  const reverseReqIdRef = useRef(0)

  const handleMapPinMove = async (nextLat: number, nextLng: number) => {
    const reqId = ++reverseReqIdRef.current
    setGeoError(null)
    setPinned((prev) => ({
      ...prev,
      lat: nextLat,
      lng: nextLng,
      streetArea: 'Updating pinned location...',
    }))
    const rev = await reverseGeocodeCoords(nextLat, nextLng, region.countryName)
    if (reverseReqIdRef.current !== reqId) return
    setPinned({
      lat: rev.lat,
      lng: rev.lng,
      streetArea: rev.streetArea,
      city: rev.city,
      state: rev.state,
      pincode: rev.pincode,
      country: rev.country,
      fullLine: rev.fullLine,
    })
  }

  return (
    <div className="mwire-add-addr-page">
      {/* Sticky Top Header + 20px Curved Location Searchbar */}
      <div className="mwire-aa-topbar">
        <button type="button" className="mwire-sp-back" aria-label="Back" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <div className="mwire-addr-searchbar mwire-aa-search">
          <Search size={16} className="mwire-addr-search-ico" />
          <input
            ref={searchInputRef}
            type="search"
            enterKeyHint="search"
            placeholder="Search area, street or pincode..."
            value={query}
            onFocus={() => setStage('search')}
            onChange={(e) => {
              setQuery(e.target.value)
              if (stage !== 'search') setStage('search')
            }}
          />
          {query && (
            <button
              type="button"
              className="mwire-search-aux"
              aria-label="Clear location search"
              onClick={() => {
                setQuery('')
                searchInputRef.current?.focus()
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Away From My Location Mode: Keyboard Active + Current Location Button + Live Map Place Results */}
      {stage === 'search' ? (
        <div className="mwire-aa-search-stage">
          <button
            type="button"
            className="mwire-aa-gps-row"
            disabled={detecting}
            onClick={() => detectCurrentOnPage()}
          >
            <span className="mwire-aa-gps-ico">
              <LocateFixed size={17} />
            </span>
            <span className="mwire-aa-gps-copy">
              <strong>{detecting ? 'Detecting your current location...' : 'Use my current location'}</strong>
              <small>Auto-detect exact pin via GPS</small>
            </span>
            <ChevronRight size={16} className="mwire-aa-gps-chev" />
          </button>

          {searchingPlaces && (
            <div className="mwire-aa-searching">Finding matching locations on map...</div>
          )}

          {query.trim().length > 0 && suggestions.length > 0 && (
            <div className="mwire-aa-suggestions">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="mwire-aa-sugg-row"
                  onClick={() => handleSelectSuggestion(s)}
                >
                  <span className="mwire-aa-sugg-pin-badge">
                    <MapPin size={16} />
                  </span>
                  <div className="mwire-aa-sugg-copy">
                    <strong>{s.title}</strong>
                    <small>{s.subtitle}</small>
                  </div>
                </button>
              ))}
            </div>
          )}

          {query.trim().length > 0 && !searchingPlaces && suggestions.length === 0 && (
            <div className="mwire-aa-no-hit">
              <p>No exact map results for &ldquo;{query.trim()}&rdquo;.</p>
              <button
                type="button"
                className="mwire-aa-manual-btn"
                onClick={() => {
                  setPinned({
                    lat: defaultLat,
                    lng: defaultLng,
                    streetArea: query.trim(),
                    city: region.countryName,
                    state: '',
                    pincode: '',
                    country: region.countryName,
                    fullLine: `${query.trim()}, ${region.countryName}`,
                  })
                  setStage('map')
                }}
              >
                Use &ldquo;{query.trim()}&rdquo; on Map
              </button>
            </div>
          )}

          {query.trim().length === 0 && (
            <div className="mwire-aa-suggestions">
              <div className="mwire-aa-popular-lbl">Popular Delivery Hubs</div>
              {FALLBACK_PLACES.slice(0, 4).map((p, idx) => (
                <button
                  key={`pop-${idx}`}
                  type="button"
                  className="mwire-aa-sugg-row"
                  onClick={() =>
                    handleSelectSuggestion({
                      id: `pop-${idx}`,
                      title: p.title,
                      subtitle: p.subtitle,
                      streetArea: p.title,
                      city: p.city,
                      state: p.state,
                      pincode: p.pincode,
                      country: p.country,
                      lat: p.lat,
                      lng: p.lng,
                    })
                  }
                >
                  <span className="mwire-aa-sugg-pin-badge">
                    <MapPin size={16} />
                  </span>
                  <div className="mwire-aa-sugg-copy">
                    <strong>{p.title}</strong>
                    <small>{p.subtitle}</small>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Map Mode: Interactive Draggable & Tappable Google-style Map + Deliver To Dock */
        <div className="mwire-aa-map-stage">
          <InteractiveDeliveryMap
            lat={pinned.lat}
            lng={pinned.lng}
            detecting={detecting}
            geoError={geoError}
            onMovePin={handleMapPinMove}
            onLocateMe={() => detectCurrentOnPage()}
          />

          <div className="mwire-aa-bottom-dock">
            {/* Deliver To Card Directly Above Add New Address Details */}
            <div className="mwire-deliver-to-card">
              <div className="mwire-dt-top">
                <span className="mwire-dt-label">DELIVER TO</span>
                <button
                  type="button"
                  className="mwire-dt-change"
                  onClick={() => {
                    setStage('search')
                    window.requestAnimationFrame(() => searchInputRef.current?.focus())
                  }}
                >
                  Change
                </button>
              </div>
              <div className="mwire-dt-body">
                <MapPin size={18} className="mwire-dt-pin" />
                <div>
                  <strong>{pinned.streetArea || pinned.city}</strong>
                  <p>{pinned.fullLine}</p>
                </div>
              </div>
            </div>

            {/* Add New Address Details Card / Expandable Form */}
            {!detailsOpen ? (
              <div className="mwire-aa-details-bar">
                <button
                  type="button"
                  className="mwire-aa-details-btn"
                  onClick={() => setDetailsOpen(true)}
                >
                  <Plus size={16} />
                  <span>Add New Address Details</span>
                </button>
                <button
                  type="button"
                  className="mwire-aa-confirm-btn"
                  onClick={() =>
                    onSaveNewAddress({
                      id: `addr-${Date.now()}`,
                      label: 'HOME',
                      recipientName: 'Delivery Receiver',
                      phone: '',
                      houseNo: '',
                      streetArea: pinned.streetArea,
                      city: pinned.city,
                      state: pinned.state,
                      pincode: pinned.pincode,
                      country: pinned.country,
                      fullLine: pinned.fullLine,
                      lat: pinned.lat,
                      lng: pinned.lng,
                    })
                  }
                >
                  Confirm &amp; Save
                </button>
              </div>
            ) : (
              <form className="mwire-aa-details-form" onSubmit={handleSaveSubmit}>
                <div className="mwire-aa-form-head">
                  <strong>Add New Address Details</strong>
                  <button
                    type="button"
                    className="mwire-locale-close"
                    aria-label="Collapse details"
                    onClick={() => setDetailsOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="mwire-aa-form-grid">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <input
                    type="text"
                    required
                    placeholder="House / Flat / Building No. *"
                    value={houseNo}
                    onChange={(e) => setHouseNo(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Landmark (Optional)"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                  />
                </div>

                <div className="mwire-aa-label-row">
                  {(['HOME', 'WORK', 'OTHER'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      className={`mwire-aa-lbl-chip ${addrLabel === lbl ? 'is-active' : ''}`}
                      onClick={() => setAddrLabel(lbl)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <button type="submit" className="mwire-aa-confirm-btn full">
                  Save Delivery Address
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
