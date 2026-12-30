import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MapPin, Navigation, Search, Radio,
  X, Crosshair, Trash2, Phone, MessageCircle,
  QrCode, Power, MessageSquarePlus, User, ArrowRight, ChevronDown, Layers
} from 'lucide-react';

// ============================================================================
// CONSTANTS & SAFE STORAGE HELPERS
// ============================================================================
const STORAGE_KEY = 'khaozi_vendors_v4';
const SESSION_KEY = 'khaozi_session_v4';
const FOLLOWS_KEY = 'khaozi_follows_v4';
const CHANNEL_NAME = 'khaozi_live_sync_channel_v4';

const getOlaMapsApiKey = () => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OLA_MAPS_API_KEY) {
      return import.meta.env.VITE_OLA_MAPS_API_KEY;
    }
    if (typeof window !== 'undefined' && window.__OLA_MAPS_API_KEY__) {
      return window.__OLA_MAPS_API_KEY__;
    }
    if (typeof process !== 'undefined' && process.env?.VITE_OLA_MAPS_API_KEY) {
      return process.env.VITE_OLA_MAPS_API_KEY;
    }
  } catch {
    // Ignore
  }
  return '';
};
const OLA_MAPS_API_KEY = getOlaMapsApiKey();

const safeStorage = {
  get: (key, fallback = null) => {
    try {
      const val = window.localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  },
  set: (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore
    }
  },
  remove: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
};

const FOOD_CATEGORIES = [
  'All',
  'Golgappe / Pani Puri',
  'Chaat',
  'Momos',
  'Chowmein / Chinese',
  'Chai & Coffee',
  'Rolls',
  'Paratha',
  'Dosa / Idli'
];

const CRAVING_CARDS = [
  {
    id: 'Golgappe / Pani Puri',
    title: 'Golgappe',
    subtitle: 'Teekha & Suji',
    img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'Momos',
    title: 'Momos',
    subtitle: 'Steam & Tandoori',
    img: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'Chai & Coffee',
    title: 'Kullad Chai',
    subtitle: 'Chai & Bun Maska',
    img: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'Chaat',
    title: 'Tikki & Chaat',
    subtitle: 'Dahi Bhalla & Papdi',
    img: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'Chowmein / Chinese',
    title: 'Chowmein',
    subtitle: 'Desi Street Noodles',
    img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'Rolls',
    title: 'Kathi Rolls',
    subtitle: 'Paneer & Egg Wraps',
    img: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80'
  }
];

const TRANSLATIONS = {
  EN: {
    discover: 'List View',
    liveMap: 'Map',
    offers: 'Deals',
    saved: 'Saved',
    vendorConsole: 'Vendor',
    locationPlaceholder: 'Your area (Jaipur)',
    searchPlaceholder: 'Search dish or chowk...',
    directions: 'Directions'
  }
};

const INITIAL_VENDORS = [
  {
    id: 'v_1',
    name: 'Sharma Ji Special Chaat',
    ownerName: 'Ramesh Sharma',
    phone: '9876543210',
    category: 'Chaat',
    landmark: 'Metro Gate No. 2, Raja Park Chowk, Jaipur',
    lat: 26.8968,
    lng: 75.8292,
    isVeg: true,
    isOnline: true,
    openingHours: '4:00 PM – 10:30 PM',
    todaysSpecial: 'Crispy Aloo Tikki & Dahi Bhalla',
    photoUrl: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    followersCount: 142,
    crowdStatus: 'No Wait',
    planType: 'FOUNDER_10',
    lastLocationUpdatedAt: Date.now() - 1000 * 60 * 8,
    profileViews: 320,
    directionRequests: 84,
    menu: [
      { name: 'Special Aloo Tikki Chaat', price: 50 },
      { name: 'Suji Golgappe (6 pcs)', price: 30 },
      { name: 'Dahi Papdi Chaat', price: 60 }
    ],
    offers: [
      {
        id: 'off_1',
        title: '2 Extra Golgappe Free on ₹60+',
        discount: 'FREE EXTRA',
        code: 'SHARMAJI',
        description: 'Valid today at Raja Park cart.'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userName: 'Aarav K.',
        rating: 5,
        comment: 'Best crispy tikki in Raja Park!',
        createdAt: '2h ago'
      }
    ]
  },
  {
    id: 'v_2',
    name: 'Kullad Chai & Bun Maska',
    ownerName: 'Suresh Verma',
    phone: '9829012345',
    category: 'Chai & Coffee',
    landmark: 'College Gate No. 1, Bapu Nagar, Jaipur',
    lat: 26.8855,
    lng: 75.8148,
    isVeg: true,
    isOnline: true,
    openingHours: '7:00 AM – 11:00 PM',
    todaysSpecial: 'Adrak Elaichi Kullad Chai',
    photoUrl: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    followersCount: 210,
    crowdStatus: 'Thodi Bheed',
    planType: 'FOUNDER_10',
    lastLocationUpdatedAt: Date.now() - 1000 * 60 * 4,
    profileViews: 480,
    directionRequests: 112,
    menu: [
      { name: 'Kullad Masala Chai', price: 20 },
      { name: 'Amul Bun Maska', price: 35 },
      { name: 'Cold Coffee', price: 60 }
    ],
    offers: [],
    reviews: []
  },
  {
    id: 'v_3',
    name: 'Pahadi Tandoori Momos',
    ownerName: 'Deepak Negi',
    phone: '9785098765',
    category: 'Momos',
    landmark: 'GT Bazaar Main Gate, Malviya Nagar, Jaipur',
    lat: 26.8549,
    lng: 75.8051,
    isVeg: false,
    isOnline: true,
    openingHours: '5:00 PM – 11:00 PM',
    todaysSpecial: 'Afghani Malai Chicken Momos',
    photoUrl: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    followersCount: 185,
    crowdStatus: 'No Wait',
    planType: 'FOUNDER_10',
    lastLocationUpdatedAt: Date.now() - 1000 * 60 * 15,
    profileViews: 410,
    directionRequests: 95,
    menu: [
      { name: 'Veg Steam Momos (8 pcs)', price: 60 },
      { name: 'Chicken Tandoori Momos', price: 110 },
      { name: 'Paneer Kurkure Momos', price: 90 }
    ],
    offers: [
      {
        id: 'off_2',
        title: '₹20 Off on Tandoori Platter',
        discount: '₹20 OFF',
        code: 'PAHADI20',
        description: 'Show code before ordering.'
      }
    ],
    reviews: []
  }
];

function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatFreshness(timestamp, nowMs) {
  if (!timestamp) return { text: 'GPS updated recently', isFresh: true };
  const mins = Math.max(1, Math.floor((nowMs - timestamp) / 60000));
  if (mins < 60) return { text: `Live GPS updated ${mins}m ago`, isFresh: true };
  const hrs = Math.floor(mins / 60);
  return { text: `Updated ${hrs}h ago`, isFresh: hrs <= 3 };
}

// ============================================================================
// MAIN APPLICATION COMPONENT (MAP-FIRST MONOCHROME ARCHITECTURE)
// ============================================================================
export default function App() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toastMessage, setToastMessage] = useState(null);

  // Session & Role
  const [session, setSession] = useState(() => safeStorage.get(SESSION_KEY, null));
  const currentRole = session?.role || 'customer';

  // Default to 'map' immediately when app opens
  const [activeTab, setActiveTab] = useState(() => {
    const savedSession = safeStorage.get(SESSION_KEY, null);
    return savedSession?.role === 'vendor' ? 'vendor_gps' : 'map';
  });

  // Vendors State
  const [vendors, setVendors] = useState(() => {
    const saved = safeStorage.get(STORAGE_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    safeStorage.set(STORAGE_KEY, INITIAL_VENDORS);
    return INITIAL_VENDORS;
  });

  // Geolocation & Saved Follows
  const [userLocation, setUserLocation] = useState({ lat: 26.885, lng: 75.815 });
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [followedVendorIds, setFollowedVendorIds] = useState(() =>
    safeStorage.get(FOLLOWS_KEY, ['v_1'])
  );

  // Map Style: 'street' | 'satellite'
  const [mapLayerMode, setMapLayerMode] = useState('street');

  // Dietary Preference: 'everything' | 'veg' | 'nonveg'
  const [dietFilter, setDietFilter] = useState('everything');

  // Search Icon Drawer & Filters
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [olaSuggestions, setOlaSuggestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openOnlyFilter, setOpenOnlyFilter] = useState(false);
  const [activeSheetTab, setActiveSheetTab] = useState('overview');

  // Map Refs
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Modals
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(() => !safeStorage.get(SESSION_KEY, null));
  const [roleModalView, setRoleModalView] = useState('customer_login');
  const [vendorSubMode, setVendorSubMode] = useState('login'); // 'login' | 'register'
  const [switchRoleLogoutWarning, setSwitchRoleLogoutWarning] = useState(false);

  // Customer Login
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerArea, setCustomerArea] = useState('');
  const [customerLocationConsent, setCustomerLocationConsent] = useState(true);
  const [otpSentCode, setOtpSentCode] = useState('');
  const [otpInput, setOtpInput] = useState('');

  // Vendor Login & Registration
  const [vendorLoginPhone, setVendorLoginPhone] = useState('');
  const [vendorLoginOtpSent, setVendorLoginOtpSent] = useState('');
  const [vendorLoginOtpInput, setVendorLoginOtpInput] = useState('');
  const [regForm, setRegForm] = useState({
    name: '',
    ownerName: '',
    phone: '',
    category: 'Golgappe / Pani Puri',
    landmark: '',
    cityArea: 'Jaipur',
    openingHours: '4:00 PM – 10:30 PM',
    isVeg: true,
    locationAccess: true
  });
  const [regOtpSent, setRegOtpSent] = useState('');
  const [regOtpInput, setRegOtpInput] = useState('');

  // Reviews, Suggest & Report
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotoUrl, setReviewPhotoUrl] = useState('');
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [suggestForm, setSuggestForm] = useState({
    name: '',
    category: 'Golgappe / Pani Puri',
    landmark: '',
    isVeg: true
  });
  const [pendingDirectionVendor, setPendingDirectionVendor] = useState(null);
  const [reportModalVendor, setReportModalVendor] = useState(null);
  const [reportReason, setReportReason] = useState('Wrong / Old Location');
  const [reportDetails, setReportDetails] = useState('');

  // Vendor Console
  const [managingVendorId, setManagingVendorId] = useState(() => session?.vendorId || 'v_1');
  const [vendorLandmarkInput, setVendorLandmarkInput] = useState('');
  const [vendorHoursInput, setVendorHoursInput] = useState('');
  const [vendorSpecialInput, setVendorSpecialInput] = useState('');
  const [isBroadcastingGps, setIsBroadcastingGps] = useState(false);
  const [isLiveTrackingCart, setIsLiveTrackingCart] = useState(false);
  const watchIdRef = useRef(null);
  const markerInstancesRef = useRef({});
  const [newMenuItemName, setNewMenuItemName] = useState('');
  const [newMenuItemPrice, setNewMenuItemPrice] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState('');
  const [newOfferCode, setNewOfferCode] = useState('');

  const t = (key) => TRANSLATIONS.EN[key] || key;

  const navItems = useMemo(
    () =>
      currentRole === 'vendor'
        ? [
            { id: 'vendor_gps', label: 'Store & GPS' },
            { id: 'vendor_menu', label: 'Menu & Deals' },
            { id: 'vendor_qr', label: 'QR Poster' },
            { id: 'vendor_stats', label: 'Insights' },
            { id: 'map', label: 'Map' }
          ]
        : [
            { id: 'map', label: t('liveMap') },
            { id: 'home', label: t('discover') },
            { id: 'offers', label: t('offers') },
            {
              id: 'saved',
              label: `${t('saved')}${followedVendorIds.length ? ` (${followedVendorIds.length})` : ''}`
            }
          ],
    [currentRole, followedVendorIds.length]
  );

  const activeNavIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeTab)
  );

  const showToast = (text, type = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Auto-request User Location immediately on App Open
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setIsLocatingUser(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(nextLoc);
          setIsLocatingUser(false);
          if (leafletMapRef.current) {
            leafletMapRef.current.flyTo([nextLoc.lat, nextLoc.lng], 14, { duration: 0.5 });
          }
        },
        () => {
          setIsLocatingUser(false);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  // Load Clean Geometric Font (Inter) & Leaflet
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (!document.getElementById('khaozi-uber-font')) {
      const fontLink = document.createElement('link');
      fontLink.id = 'khaozi-uber-font';
      fontLink.rel = 'stylesheet';
      fontLink.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(fontLink);
    }

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (window.L) {
      setMapReady(true);
    } else if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => setMapReady(true);
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  // Multi-tab sync
  useEffect(() => {
    let bc = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        bc = new window.BroadcastChannel(CHANNEL_NAME);
        bc.onmessage = (event) => {
          if (event.data?.type === 'SYNC_VENDORS' && Array.isArray(event.data.payload)) {
            setVendors(event.data.payload);
          }
        };
      }
    } catch {
      // Ignore
    }
    return () => {
      try {
        if (bc) bc.close();
      } catch {
        // Ignore
      }
    };
  }, []);

  const persistVendors = (nextVendors) => {
    setVendors(nextVendors);
    safeStorage.set(STORAGE_KEY, nextVendors);
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const bc = new window.BroadcastChannel(CHANNEL_NAME);
        bc.postMessage({ type: 'SYNC_VENDORS', payload: nextVendors });
        bc.close();
      }
    } catch {
      // Ignore
    }
  };

  const updateVendorInDB = (vendorId, patch) => {
    const updated = vendors.map((v) => (v.id === vendorId ? { ...v, ...patch } : v));
    persistVendors(updated);
  };

  const updateSession = (nextSession) => {
    setSession(nextSession);
    if (nextSession) {
      safeStorage.set(SESSION_KEY, nextSession);
    } else {
      safeStorage.remove(SESSION_KEY);
    }
  };

  const selectedVendor = useMemo(
    () => vendors.find((v) => v.id === selectedVendorId) || null,
    [vendors, selectedVendorId]
  );

  const managingVendor = useMemo(
    () => vendors.find((v) => v.id === managingVendorId) || vendors[0] || null,
    [vendors, managingVendorId]
  );

  const foundingSlotsRemaining = useMemo(
    () => Math.max(0, 10 - vendors.filter((v) => v.planType === 'FOUNDER_10').length),
    [vendors]
  );

  // Filtered Vendors
  const processedVendors = useMemo(() => {
    const isSavedTab = activeTab === 'saved';
    const processed = vendors
      .filter((v) => {
        if (isSavedTab && !followedVendorIds.includes(v.id)) return false;
        if (!isSavedTab && selectedCategory !== 'All' && v.category !== selectedCategory) return false;
        if (!isSavedTab && dietFilter === 'veg' && !v.isVeg) return false;
        if (!isSavedTab && dietFilter === 'nonveg' && v.isVeg) return false;
        if (!isSavedTab && openOnlyFilter && v.isOnline === false) return false;

        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchName = v.name.toLowerCase().includes(q);
          const matchCat = v.category.toLowerCase().includes(q);
          const matchLandmark = v.landmark.toLowerCase().includes(q);
          const matchMenu = (v.menu || []).some((m) => m.name.toLowerCase().includes(q));
          if (!matchName && !matchCat && !matchLandmark && !matchMenu) return false;
        }
        return true;
      })
      .map((v) => ({
        ...v,
        distanceKm: userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, v.lat, v.lng)
          : null,
        freshness: formatFreshness(v.lastLocationUpdatedAt, nowMs)
      }));

    processed.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    return processed;
  }, [
    vendors,
    activeTab,
    selectedCategory,
    dietFilter,
    openOnlyFilter,
    followedVendorIds,
    searchQuery,
    userLocation,
    nowMs
  ]);

  // Ola Maps Place Autocomplete
  useEffect(() => {
    if (!OLA_MAPS_API_KEY || searchQuery.trim().length < 3) {
      setOlaSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.olamaps.io/places/v1/autocomplete?input=${encodeURIComponent(
            searchQuery
          )}&location=${userLocation.lat},${userLocation.lng}&api_key=${OLA_MAPS_API_KEY}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        setOlaSuggestions(Array.isArray(data?.predictions) ? data.predictions.slice(0, 5) : []);
      } catch {
        // Ignore aborted or network errors
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, userLocation.lat, userLocation.lng]);

  // Initialize Clean Monochrome / Satellite Leaflet Map on 'map' view
  useEffect(() => {
    if (!mapReady || !window.L || activeTab !== 'map' || !mapContainerRef.current) return;

    const L = window.L;
    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.lat, userLocation.lng],
        zoom: 14,
        zoomControl: false
      });

      const initialTile = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
        className: 'khaozi-mono-tiles'
      }).addTo(map);

      tileLayerRef.current = initialTile;
      markersLayerRef.current = L.layerGroup().addTo(map);
      leafletMapRef.current = map;
    }

    const map = leafletMapRef.current;

    // Switch between Street (Monochrome) and Satellite view
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    if (mapLayerMode === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri Satellite',
          maxZoom: 19
        }
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
        className: 'khaozi-mono-tiles'
      }).addTo(map);
    }

    const markersLayer = markersLayerRef.current;
    const activeIds = new Set(processedVendors.map((v) => v.id));

    // Remove markers that are no longer filtered in
    Object.keys(markerInstancesRef.current).forEach((id) => {
      if (!activeIds.has(id)) {
        markersLayer.removeLayer(markerInstancesRef.current[id]);
        delete markerInstancesRef.current[id];
      }
    });

    // Smoothly glide existing moving stall markers or create new ones
    processedVendors.forEach((vendor) => {
      const isOnline = vendor.isOnline !== false;
      const isSelected = selectedVendorId === vendor.id;
      const bg = !isOnline ? '#E5E5E5' : isSelected ? '#000000' : '#FFFFFF';
      const text = !isOnline ? '#737373' : isSelected ? '#FFFFFF' : '#000000';
      const border = !isOnline
        ? '1px solid #D4D4D4'
        : isSelected
        ? '1.5px solid #FFFFFF'
        : '1px solid rgba(0,0,0,0.12)';
      const shortName = vendor.name.length > 20 ? `${vendor.name.slice(0, 19)}…` : vendor.name;
      const distLabel = vendor.distanceKm !== null ? `${vendor.distanceKm.toFixed(1)} km` : `${vendor.rating}★`;

      const pinHtml = `
        <div style="display:inline-flex;align-items:center;gap:6px;background:${bg};color:${text};border:${border};padding:7px 14px;border-radius:9999px;box-shadow:0 10px 25px -5px rgba(0,0,0,0.18),0 4px 10px -2px rgba(0,0,0,0.08);font-family:'Inter',sans-serif;white-space:nowrap;cursor:pointer;transition:all 0.35s cubic-bezier(0.32,0.72,0,1);${!isOnline ? 'opacity:0.85;filter:grayscale(100%);' : ''}">
          <span style="font-size:11px;font-weight:700;letter-spacing:-0.01em;">${shortName}</span>
          ${isOnline ? `<span style="font-size:10px;font-weight:600;opacity:0.75;">${distLabel}</span>` : ''}
        </div>
      `;

      const stallIcon = L.divIcon({
        className: 'khaozi-uber-pin',
        html: pinHtml,
        iconSize: [160, 34],
        iconAnchor: [80, 17]
      });

      const existingMarker = markerInstancesRef.current[vendor.id];
      if (existingMarker) {
        existingMarker.setLatLng([vendor.lat, vendor.lng]);
        existingMarker.setIcon(stallIcon);
      } else {
        const marker = L.marker([vendor.lat, vendor.lng], { icon: stallIcon });
        marker.on('click', () => {
          setSelectedVendorId(vendor.id);
          setActiveSheetTab('overview');
          updateVendorInDB(vendor.id, { profileViews: (vendor.profileViews || 0) + 1 });
          map.flyTo([vendor.lat, vendor.lng], 15, { duration: 0.45 });
        });
        marker.addTo(markersLayer);
        markerInstancesRef.current[vendor.id] = marker;
      }
    });

    setTimeout(() => map.invalidateSize(), 100);
  }, [mapReady, activeTab, mapLayerMode, processedVendors, userLocation, selectedVendorId]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        tileLayerRef.current = null;
        userMarkerRef.current = null;
        markerInstancesRef.current = {};
      }
    };
  }, [activeTab]);

  // Continuous GPS watch for moving street carts when Vendor enables Live Auto-Track
  useEffect(() => {
    if (!isLiveTrackingCart || !managingVendor?.id) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!navigator.geolocation) {
      showToast('GPS not supported on this device', 'error');
      setIsLiveTrackingCart(false);
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        updateVendorInDB(managingVendor.id, {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isOnline: true,
          lastLocationUpdatedAt: Date.now()
        });
      },
      () => {
        showToast('Unable to stream continuous GPS', 'error');
        setIsLiveTrackingCart(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [isLiveTrackingCart, managingVendor?.id]);

  const allOffers = useMemo(
    () =>
      vendors.flatMap((v) =>
        (v.offers || []).map((offer) => ({
          ...offer,
          vendor: v
        }))
      ),
    [vendors]
  );

  const triggerDeviceLocationAccess = (onComplete) => {
    if (!navigator.geolocation) {
      if (onComplete) onComplete();
      return;
    }
    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(nextLoc);
        setIsLocatingUser(false);
        if (leafletMapRef.current) {
          leafletMapRef.current.flyTo([nextLoc.lat, nextLoc.lng], 15, { duration: 0.45 });
        }
        if (onComplete) onComplete();
      },
      () => {
        setIsLocatingUser(false);
        showToast('Could not fetch GPS location', 'error');
        if (onComplete) onComplete();
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const triggerCustomerOtp = () => {
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim() || cleanPhone.length < 10) {
      showToast('Enter name and 10-digit mobile number', 'error');
      return;
    }
    const generated = String(Math.floor(1000 + Math.random() * 9000));
    setOtpSentCode(generated);
    setOtpInput(generated);
    showToast(`OTP sent: ${generated}`);
  };

  const handleCustomerLogin = (e) => {
    e.preventDefault();
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!otpSentCode) {
      triggerCustomerOtp();
      return;
    }
    if (otpInput.trim() !== otpSentCode) {
      showToast('Invalid 4-digit OTP', 'error');
      return;
    }
    const newSession = {
      role: 'customer',
      contact: customerName.trim(),
      fullName: customerName.trim(),
      phone: cleanPhone,
      area: customerArea.trim() || 'Jaipur'
    };
    updateSession(newSession);
    setShowRoleModal(false);
    setOtpSentCode('');
    setOtpInput('');
    showToast(`Signed in as ${newSession.fullName}`);

    const openPending = () => {
      if (pendingDirectionVendor) {
        const target = pendingDirectionVendor;
        setPendingDirectionVendor(null);
        window.open(
          `https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}`,
          '_blank',
          'noopener,noreferrer'
        );
      }
    };
    if (customerLocationConsent) triggerDeviceLocationAccess(openPending);
    else openPending();
  };

  const handleSendVendorLoginOtp = () => {
    const cleaned = vendorLoginPhone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      showToast('Enter 10-digit registered mobile number', 'error');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setVendorLoginOtpSent(code);
    setVendorLoginOtpInput(code);
    showToast(`Vendor OTP: ${code}`);
  };

  const handleVendorPhoneLogin = (e) => {
    e.preventDefault();
    const cleaned = vendorLoginPhone.replace(/\D/g, '');
    if (!vendorLoginOtpSent) {
      handleSendVendorLoginOtp();
      return;
    }
    if (vendorLoginOtpInput.trim() !== vendorLoginOtpSent) {
      showToast('Invalid OTP', 'error');
      return;
    }
    const found = vendors.find((v) => v.phone.replace(/\D/g, '').includes(cleaned)) || vendors[0];
    setManagingVendorId(found.id);
    updateSession({
      role: 'vendor',
      contact: found.ownerName,
      phone: cleaned,
      vendorId: found.id,
      stallName: found.name
    });
    setActiveTab('vendor_gps');
    setShowRoleModal(false);
    setVendorLoginPhone('');
    setVendorLoginOtpSent('');
    setVendorLoginOtpInput('');
    showToast(`Welcome, ${found.ownerName}`);
  };

  const handleSendRegisterOtp = () => {
    const cleanPhone = regForm.phone.replace(/\D/g, '');
    if (!regForm.name.trim() || !regForm.ownerName.trim() || !regForm.landmark.trim() || cleanPhone.length < 10) {
      showToast('Fill all stall details first', 'error');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setRegOtpSent(code);
    setRegOtpInput(code);
    showToast(`Verification OTP: ${code}`);
  };

  const handleRegisterStall = (e) => {
    e.preventDefault();
    const cleanPhone = regForm.phone.replace(/\D/g, '');
    if (!regOtpSent) {
      handleSendRegisterOtp();
      return;
    }
    if (regOtpInput.trim() !== regOtpSent) {
      showToast('Invalid OTP', 'error');
      return;
    }
    const newStallId = `v_${Date.now()}`;
    const newStall = {
      id: newStallId,
      name: regForm.name.trim(),
      ownerName: regForm.ownerName.trim(),
      phone: cleanPhone,
      category: regForm.category,
      landmark: `${regForm.landmark.trim()} (${regForm.cityArea.trim() || 'Jaipur'})`,
      lat: userLocation?.lat || 26.89 + (Math.random() - 0.5) * 0.03,
      lng: userLocation?.lng || 75.81 + (Math.random() - 0.5) * 0.03,
      isVeg: regForm.isVeg,
      isOnline: true,
      openingHours: regForm.openingHours,
      todaysSpecial: `Fresh ${regForm.category}`,
      hygieneTags: ['Pocket Friendly'],
      photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      rating: 5.0,
      followersCount: 1,
      crowdStatus: 'No Wait',
      planType: foundingSlotsRemaining > 0 ? 'FOUNDER_10' : 'REGULAR_399',
      subscriptionStatus: 'trial_active',
      lastLocationUpdatedAt: Date.now(),
      profileViews: 1,
      directionRequests: 0,
      menu: [{ name: `Special ${regForm.category}`, price: 50 }],
      offers: [],
      reviews: []
    };
    persistVendors([newStall, ...vendors]);
    setManagingVendorId(newStallId);
    updateSession({
      role: 'vendor',
      contact: newStall.ownerName,
      phone: cleanPhone,
      vendorId: newStallId,
      stallName: newStall.name
    });
    setRegOtpSent('');
    setRegOtpInput('');
    setShowRoleModal(false);
    setActiveTab('vendor_gps');
    showToast('Stall registered & live');
  };

  const handleLogout = () => {
    updateSession(null);
    setActiveTab('map');
    setShowRoleModal(false);
    showToast('Logged out');
  };

  const handleGetDirections = (vendor) => {
    if (!session) {
      setPendingDirectionVendor(vendor);
      setRoleModalView('customer_login');
      setShowRoleModal(true);
      return;
    }
    updateVendorInDB(vendor.id, { directionRequests: (vendor.directionRequests || 0) + 1 });
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${vendor.lat},${vendor.lng}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleShareStall = (vendor, e) => {
    if (e) e.stopPropagation();
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${vendor.lat},${vendor.lng}`;
    const shareText = `${vendor.name} (${vendor.isOnline !== false ? 'Open' : 'Offline'}) at ${vendor.landmark} — ${mapsUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  const toggleFollowVendor = (vendorId, e) => {
    if (e) e.stopPropagation();
    const isFollowing = followedVendorIds.includes(vendorId);
    const updated = isFollowing
      ? followedVendorIds.filter((id) => id !== vendorId)
      : [...followedVendorIds, vendorId];
    setFollowedVendorIds(updated);
    safeStorage.set(FOLLOWS_KEY, updated);
    const target = vendors.find((v) => v.id === vendorId);
    if (target) {
      updateVendorInDB(vendorId, {
        followersCount: Math.max(0, (target.followersCount || 0) + (isFollowing ? -1 : 1))
      });
    }
    showToast(isFollowing ? 'Removed from saved' : 'Saved');
  };

  const handleAddCustomerReview = (e) => {
    e.preventDefault();
    if (!selectedVendor || !reviewComment.trim()) return;
    const newReview = {
      id: `rev_${Date.now()}`,
      userName: session?.fullName || session?.contact || 'Jaipur Foodie',
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
      photoUrl: reviewPhotoUrl.trim(),
      createdAt: 'Just now'
    };
    const existing = selectedVendor.reviews || [];
    updateVendorInDB(selectedVendor.id, { reviews: [newReview, ...existing] });
    setReviewComment('');
    setReviewPhotoUrl('');
    showToast('Review posted');
  };

  const handleReviewPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReviewPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSuggestNewStall = (e) => {
    e.preventDefault();
    if (!suggestForm.name.trim() || !suggestForm.landmark.trim()) return;
    const suggested = {
      id: `v_${Date.now()}`,
      name: suggestForm.name.trim(),
      ownerName: 'Community',
      phone: '9000000000',
      category: suggestForm.category,
      landmark: suggestForm.landmark.trim(),
      lat: (userLocation?.lat || 26.89) + (Math.random() - 0.5) * 0.02,
      lng: (userLocation?.lng || 75.81) + (Math.random() - 0.5) * 0.02,
      isVeg: suggestForm.isVeg,
      isOnline: true,
      openingHours: '5:00 PM – 10:00 PM',
      todaysSpecial: 'Community Spotted Cart',
      hygieneTags: ['Pocket Friendly'],
      photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      rating: 4.7,
      followersCount: 1,
      crowdStatus: 'No Wait',
      planType: 'REGULAR_399',
      subscriptionStatus: 'trial_active',
      lastLocationUpdatedAt: Date.now(),
      profileViews: 1,
      directionRequests: 0,
      menu: [{ name: `Popular ${suggestForm.category}`, price: 40 }],
      offers: [],
      reviews: []
    };
    persistVendors([suggested, ...vendors]);
    setSuggestForm({ name: '', category: 'Golgappe / Pani Puri', landmark: '', isVeg: true });
    setShowSuggestModal(false);
    showToast('Stall added to live map');
  };

  // Vendor Controls
  const handleToggleVendorOnline = (vendor) => {
    if (!vendor) return;
    const nextOnline = vendor.isOnline === false;
    updateVendorInDB(vendor.id, {
      isOnline: nextOnline,
      lastLocationUpdatedAt: nextOnline ? Date.now() : vendor.lastLocationUpdatedAt
    });
    showToast(nextOnline ? 'Store is now ONLINE' : 'Store marked OFFLINE');
  };

  const handleVendorImHereBroadcast = (vendor) => {
    if (!vendor) return;
    setIsBroadcastingGps(true);
    const nextLandmark = vendorLandmarkInput.trim() || vendor.landmark;
    const finish = (lat, lng) => {
      updateVendorInDB(vendor.id, {
        lat,
        lng,
        landmark: nextLandmark,
        isOnline: true,
        lastLocationUpdatedAt: Date.now()
      });
      setVendorLandmarkInput('');
      setIsBroadcastingGps(false);
      showToast('Live GPS pin updated');
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => finish(pos.coords.latitude, pos.coords.longitude),
        () => finish(vendor.lat, vendor.lng),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      finish(vendor.lat, vendor.lng);
    }
  };

  const handleSaveVendorDetails = (e) => {
    e.preventDefault();
    if (!managingVendor) return;
    updateVendorInDB(managingVendor.id, {
      openingHours: vendorHoursInput.trim() || managingVendor.openingHours,
      todaysSpecial: vendorSpecialInput.trim() || managingVendor.todaysSpecial
    });
    setVendorHoursInput('');
    setVendorSpecialInput('');
    showToast('Details saved');
  };

  const handleVendorPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !managingVendor) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateVendorInDB(managingVendor.id, { photoUrl: reader.result });
        showToast('Photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddMenuItem = (e) => {
    e.preventDefault();
    if (!managingVendor || !newMenuItemName.trim() || !newMenuItemPrice) return;
    updateVendorInDB(managingVendor.id, {
      menu: [...(managingVendor.menu || []), { name: newMenuItemName.trim(), price: Number(newMenuItemPrice) }]
    });
    setNewMenuItemName('');
    setNewMenuItemPrice('');
    showToast('Item added');
  };

  const handleRemoveMenuItem = (idx) => {
    if (!managingVendor) return;
    updateVendorInDB(managingVendor.id, {
      menu: (managingVendor.menu || []).filter((_, i) => i !== idx)
    });
  };

  const handlePublishOffer = (e) => {
    e.preventDefault();
    if (!managingVendor || !newOfferTitle.trim() || !newOfferDiscount.trim()) return;
    const nextOffer = {
      id: `off_${Date.now()}`,
      title: newOfferTitle.trim(),
      discount: newOfferDiscount.trim().toUpperCase(),
      code: (newOfferCode.trim() || 'KHAOZI').toUpperCase(),
      description: 'Valid today at stall counter.'
    };
    updateVendorInDB(managingVendor.id, { offers: [nextOffer, ...(managingVendor.offers || [])] });
    setNewOfferTitle('');
    setNewOfferDiscount('');
    setNewOfferCode('');
    showToast('Offer published');
  };

  return (
    <div
      className="min-h-screen bg-white text-black antialiased selection:bg-black selection:text-white"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Grayscale CSS for Uber-like clean monochrome map tiles */}
      <style>{`
        .khaozi-mono-tiles {
          filter: grayscale(100%) contrast(1.04) brightness(1.02);
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .khaozi-spring-pill {
          transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1), width 0.38s cubic-bezier(0.32, 0.72, 0, 1);
        }
        .khaozi-capsule-shadow {
          box-shadow: 0 10px 28px -6px rgba(0, 0, 0, 0.10), 0 2px 6px -1px rgba(0, 0, 0, 0.05);
        }
      `}</style>

      {/* MINIMAL UBER TOAST */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 rounded-lg shadow-xl text-xs font-medium tracking-tight transition-all ${
            toastMessage.type === 'error'
              ? 'bg-[#DC2626] text-white'
              : 'bg-black text-white border border-white/15'
          }`}
        >
          {toastMessage.text}
        </div>
      )}

      {/* ==================================================================== */}
      {/* CRISP WHITE MINIMAL KHAOZI HEADER                                    */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-black border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* LEFT: ENLARGED BLACK DOT PROFILE BUTTON + KHAOZI + NAVIGATION */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2.5">
              {/* Enlarged black dot next to KHAOZI acts directly as the Profile button */}
              <button
                onClick={() => {
                  setSwitchRoleLogoutWarning(false);
                  setRoleModalView(session?.role === 'vendor' ? 'vendor_login' : 'customer_login');
                  setShowRoleModal(true);
                }}
                className="w-8 h-8 rounded-full bg-black hover:bg-neutral-800 text-white flex items-center justify-center transition-transform active:scale-95 shrink-0 shadow-sm"
                title={session ? session.contact : 'Profile / Login'}
              >
                {session?.contact ? (
                  <span className="text-xs font-bold uppercase">
                    {session.contact.trim().charAt(0)}
                  </span>
                ) : (
                  <User className="w-4 h-4 text-white" />
                )}
              </button>

              <button
                onClick={() => setActiveTab(currentRole === 'vendor' ? 'vendor_gps' : 'map')}
                className="text-lg sm:text-xl font-extrabold tracking-tight text-black"
              >
                KHAOZI
              </button>
            </div>

            {/* DRIBBBLE-STYLE SLIDING CAPSULE NAVIGATION */}
            <nav
              className="hidden md:grid relative bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow"
              style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
            >
              <div
                className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black shadow-sm pointer-events-none"
                style={{
                  width: `calc((100% - 8px) / ${navItems.length})`,
                  transform: `translateX(${activeNavIndex * 100}%)`
                }}
              />
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors duration-300 text-center whitespace-nowrap ${
                      isActive ? 'text-white' : 'text-neutral-400 hover:text-neutral-800'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* RIGHT: SINGLE-CLICK DIET TOGGLE (All -> Veg -> Non) + EXPANDABLE SEARCH */}
          <div className="flex items-center gap-2.5">
            {currentRole === 'customer' && (
              <button
                onClick={() =>
                  setDietFilter((prev) =>
                    prev === 'everything' ? 'veg' : prev === 'veg' ? 'nonveg' : 'everything'
                  )
                }
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 khaozi-capsule-shadow ${
                  dietFilter === 'veg'
                    ? 'bg-[#16A34A] text-white'
                    : dietFilter === 'nonveg'
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-white border border-neutral-200/90 text-black hover:border-neutral-300'
                }`}
                title="Click to switch: All → Veg → Non"
              >
                {dietFilter === 'veg' ? 'Veg' : dietFilter === 'nonveg' ? 'Non' : 'All'}
              </button>
            )}

            {/* Expandable Search Icon on Right (includes Category Pills inside) */}
            {isSearchOpen ? (
              <div className="relative flex items-center bg-white rounded-full px-3.5 py-1.5 w-48 sm:w-72 border border-neutral-200 khaozi-capsule-shadow transition-all">
                <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0 mr-2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent text-xs font-medium outline-none"
                />
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setOlaSuggestions([]);
                    setIsSearchOpen(false);
                  }}
                  className="text-neutral-400 hover:text-black ml-1 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="absolute right-0 top-11 w-72 sm:w-80 bg-white text-black rounded-2xl khaozi-capsule-shadow border border-neutral-200 overflow-hidden z-50">
                  {/* Food Categories inside Search */}
                  <div className="p-3 border-b border-neutral-100">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            setSelectedCategory(cat);
                            setIsSearchOpen(false);
                          }}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-300 active:scale-95 ${
                            selectedCategory === cat
                              ? 'bg-black text-white'
                              : 'bg-[#F6F6F6] text-neutral-600 hover:text-black'
                          }`}
                        >
                          {cat === 'All' ? 'All Food' : cat.split(' / ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ola Maps Autocomplete Results */}
                  {olaSuggestions.length > 0 && (
                    <div>
                      {olaSuggestions.map((place, idx) => (
                        <button
                          key={place.place_id || idx}
                          onClick={() => {
                            const lat = place.geometry?.location?.lat;
                            const lng = place.geometry?.location?.lng;
                            if (lat && lng) setUserLocation({ lat, lng });
                            setSearchQuery('');
                            setOlaSuggestions([]);
                            setIsSearchOpen(false);
                            setActiveTab('map');
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-neutral-100 border-b last:border-b-0 border-neutral-100 text-xs"
                        >
                          <p className="font-semibold truncate">
                            {place.structured_formatting?.main_text || place.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="relative w-9 h-9 rounded-full bg-white border border-neutral-200/90 khaozi-capsule-shadow hover:border-neutral-300 active:scale-95 flex items-center justify-center text-black transition-all"
                title="Search & Categories"
              >
                <Search className="w-4 h-4" />
                {selectedCategory !== 'All' && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-black border-2 border-white" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* MOBILE SLIDING CAPSULE SUB-NAV */}
        <div className="flex md:hidden px-4 pb-2.5">
          <div
            className="relative grid w-full bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow"
            style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
          >
            <div
              className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
              style={{
                width: `calc((100% - 8px) / ${navItems.length})`,
                transform: `translateX(${activeNavIndex * 100}%)`
              }}
            />
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative z-10 py-1.5 rounded-full text-[11px] font-semibold transition-colors duration-300 truncate px-1 ${
                    isActive ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: CLEAN LIST VIEW (NO CLUTTER, NO EXTRA HEADINGS)              */}
      {/* ==================================================================== */}
      {(activeTab === 'home' || activeTab === 'saved') && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* MINIMAL DISH & FILTER BAR */}
          {activeTab === 'home' && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              <button
                onClick={() => setOpenOnlyFilter(!openOnlyFilter)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 whitespace-nowrap ${
                  openOnlyFilter
                    ? 'bg-black text-white khaozi-capsule-shadow'
                    : 'bg-white border border-neutral-200/90 text-neutral-500 hover:text-black khaozi-capsule-shadow'
                }`}
              >
                Open now
              </button>
              {FOOD_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-black text-white khaozi-capsule-shadow'
                      : 'bg-white border border-neutral-200/90 text-neutral-500 hover:text-black khaozi-capsule-shadow'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* CLEAN STALL GRID */}
          {processedVendors.length === 0 ? (
            <div className="border border-neutral-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-black">No stalls found.</p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setOpenOnlyFilter(false);
                  setDietFilter('everything');
                  setSearchQuery('');
                  setActiveTab('map');
                }}
                className="bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-lg"
              >
                Reset
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {processedVendors.map((v) => {
                const isOnline = v.isOnline !== false;
                return (
                  <div
                    key={v.id}
                    onClick={() => {
                      setSelectedVendorId(v.id);
                      setActiveSheetTab('overview');
                      updateVendorInDB(v.id, { profileViews: (v.profileViews || 0) + 1 });
                    }}
                    className="group bg-white border border-neutral-200 hover:border-black rounded-2xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-neutral-100 overflow-hidden">
                        <img
                          src={v.photoUrl}
                          alt={v.name}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-[11px] font-semibold text-black khaozi-capsule-shadow">
                          <span>{isOnline ? 'Open' : 'Offline'}</span>
                        </div>
                        <div className="absolute top-3 right-3 bg-black text-white px-3 py-1 rounded-full text-[11px] font-semibold khaozi-capsule-shadow">
                          {v.rating} ★
                        </div>
                      </div>

                      <div className="p-4 space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                          {v.category}
                        </p>
                        <h3 className="text-base font-bold text-black leading-snug">{v.name}</h3>
                        <p className="text-xs text-neutral-600 line-clamp-1">{v.landmark}</p>
                        {v.distanceKm !== null && (
                          <p className="text-xs text-neutral-500 pt-0.5">
                            {v.distanceKm.toFixed(1)} km away
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-neutral-100 flex items-center justify-between">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVendorId(v.id);
                          setActiveSheetTab('menu');
                        }}
                        className="text-xs font-semibold text-neutral-700 hover:text-black"
                      >
                        Menu ({(v.menu || []).length})
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGetDirections(v);
                        }}
                        className="bg-black text-white hover:bg-neutral-800 active:scale-95 text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 transition-all khaozi-capsule-shadow"
                      >
                        <span>{t('directions')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: FULL-SCREEN LIVE MAP (DEFAULT HOME SCREEN)                   */}
      {/* ==================================================================== */}
      {activeTab === 'map' && (
        <div className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-neutral-100">
          <div ref={mapContainerRef} className="absolute inset-0 z-0" />

          {/* Bottom-Right Map Controls: Dribbble Sliding Capsule (Map | Satellite) + GPS + Spot Cart */}
          <div className="absolute bottom-32 right-3 z-20 flex flex-col items-end gap-2.5">
            {/* Exact Dribbble-style Dual Sliding Pill Switcher */}
            <div className="relative grid grid-cols-2 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow w-44">
              <div
                className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                style={{
                  width: 'calc(50% - 4px)',
                  transform: mapLayerMode === 'satellite' ? 'translateX(100%)' : 'translateX(0%)'
                }}
              />
              <button
                onClick={() => setMapLayerMode('street')}
                className={`relative z-10 py-1.5 rounded-full text-xs font-semibold transition-colors duration-300 ${
                  mapLayerMode === 'street' ? 'text-white' : 'text-neutral-400 hover:text-neutral-700'
                }`}
              >
                Map
              </button>
              <button
                onClick={() => setMapLayerMode('satellite')}
                className={`relative z-10 py-1.5 rounded-full text-xs font-semibold transition-colors duration-300 ${
                  mapLayerMode === 'satellite' ? 'text-white' : 'text-neutral-400 hover:text-neutral-700'
                }`}
              >
                Satellite
              </button>
            </div>

            <button
              onClick={() => triggerDeviceLocationAccess()}
              className="bg-white border border-neutral-200/90 hover:border-neutral-300 active:scale-95 transition-all khaozi-capsule-shadow p-3 rounded-full text-black"
              title="My Location"
            >
              <Crosshair className={`w-4 h-4 ${isLocatingUser ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setShowSuggestModal(true)}
              className="bg-black text-white hover:bg-neutral-800 active:scale-95 transition-all khaozi-capsule-shadow p-3 rounded-full"
              title="Add a Street Cart"
            >
              <MessageSquarePlus className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Horizontal Nearby Food Options */}
          <div className="absolute bottom-3 left-3 right-3 z-20 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {processedVendors.map((v) => {
              const isOnline = v.isOnline !== false;
              return (
                <div
                  key={v.id}
                  onClick={() => {
                    setSelectedVendorId(v.id);
                    setActiveSheetTab('overview');
                    if (leafletMapRef.current) {
                      leafletMapRef.current.flyTo([v.lat, v.lng], 15, { duration: 0.4 });
                    }
                  }}
                  className={`min-w-[260px] border rounded-2xl p-3 khaozi-capsule-shadow cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    !isOnline
                      ? 'bg-neutral-200/90 border-neutral-300 text-neutral-500 grayscale'
                      : selectedVendorId === v.id
                      ? 'bg-white border-black ring-1 ring-black'
                      : 'bg-white border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={v.photoUrl}
                      alt={v.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 bg-neutral-100"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                        {isOnline && v.distanceKm !== null && (
                          <>
                            <span>{v.distanceKm.toFixed(1)} km</span>
                            <span>•</span>
                          </>
                        )}
                        <span>{v.category.split(' / ')[0]}</span>
                      </div>
                      <p className={`font-bold text-xs truncate mt-0.5 ${isOnline ? 'text-black' : 'text-neutral-600'}`}>
                        {v.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">{v.landmark}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGetDirections(v);
                    }}
                    className={`p-2.5 rounded-full shrink-0 transition-transform active:scale-95 ${
                      isOnline ? 'bg-black text-white' : 'bg-neutral-400 text-white'
                    }`}
                    title="Directions"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 3: DEALS                                                        */}
      {/* ==================================================================== */}
      {activeTab === 'offers' && (
        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-10 space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Today’s street deals</h2>
            <p className="text-xs text-neutral-500">Show the coupon code directly at the cart counter.</p>
          </div>

          {allOffers.length === 0 ? (
            <div className="border border-neutral-200 rounded-2xl p-10 text-center text-xs text-neutral-500">
              No active deals right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="border border-neutral-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="bg-black text-white text-[11px] font-bold px-2.5 py-1 rounded-md">
                        {offer.discount}
                      </span>
                      <span className="font-mono text-xs font-bold border border-dashed border-black px-2.5 py-1 rounded">
                        {offer.code}
                      </span>
                    </div>
                    <h3 className="text-base font-bold pt-1">{offer.title}</h3>
                    <p className="text-xs text-neutral-600">{offer.description}</p>
                    <p className="text-xs font-semibold text-neutral-500 pt-1">
                      At {offer.vendor.name} • {offer.vendor.landmark}
                    </p>
                  </div>
                  <button
                    onClick={() => handleGetDirections(offer.vendor)}
                    className="w-full bg-black text-white text-xs font-semibold py-2.5 rounded-lg"
                  >
                    Navigate to cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 4: VENDOR CONSOLE (MONOCHROME)                                  */}
      {/* ==================================================================== */}
      {activeTab.startsWith('vendor_') && managingVendor && (
        <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
          {/* Store Status Banner */}
          <div className="border border-neutral-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Vendor Dashboard
              </p>
              <h2 className="text-xl font-bold mt-0.5">{managingVendor.name}</h2>
              <p className="text-xs text-neutral-600 mt-0.5">{managingVendor.landmark}</p>
            </div>

            <button
              onClick={() => handleToggleVendorOnline(managingVendor)}
              className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                managingVendor.isOnline !== false
                  ? 'bg-black text-white'
                  : 'bg-neutral-200 text-neutral-800'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{managingVendor.isOnline !== false ? 'Store ONLINE' : 'Store OFFLINE'}</span>
            </button>
          </div>

          {activeTab === 'vendor_gps' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-neutral-200 rounded-2xl p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold">Moving cart live GPS</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isLiveTrackingCart;
                      setIsLiveTrackingCart(next);
                      showToast(next ? 'Auto-tracking moving cart GPS' : 'Auto-tracking paused');
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all khaozi-capsule-shadow ${
                      isLiveTrackingCart ? 'bg-black text-white' : 'bg-[#F6F6F6] text-neutral-600'
                    }`}
                  >
                    {isLiveTrackingCart ? '● Live Moving GPS ON' : 'Auto-Track Cart'}
                  </button>
                </div>
                <p className="text-neutral-600">
                  Keep Auto-Track ON while moving your cart, or tap below whenever you stop at a new chowk.
                </p>
                <input
                  type="text"
                  placeholder={`Current chowk / gate (${managingVendor.landmark})`}
                  value={vendorLandmarkInput}
                  onChange={(e) => setVendorLandmarkInput(e.target.value)}
                  className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                />
                <button
                  onClick={() => handleVendorImHereBroadcast(managingVendor)}
                  disabled={isBroadcastingGps}
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <Radio className="w-4 h-4" />
                  <span>{isBroadcastingGps ? 'Updating GPS...' : "I'm Here — Update Cart Spot"}</span>
                </button>
              </div>

              <form onSubmit={handleSaveVendorDetails} className="border border-neutral-200 rounded-2xl p-5 space-y-3 text-xs">
                <h3 className="text-base font-bold">Hours & Today’s Special</h3>
                <input
                  type="text"
                  placeholder={`Hours (${managingVendor.openingHours})`}
                  value={vendorHoursInput}
                  onChange={(e) => setVendorHoursInput(e.target.value)}
                  className="w-full p-3 bg-[#F5F5F5] rounded-xl outline-none"
                />
                <input
                  type="text"
                  placeholder={`Today's special (${managingVendor.todaysSpecial})`}
                  value={vendorSpecialInput}
                  onChange={(e) => setVendorSpecialInput(e.target.value)}
                  className="w-full p-3 bg-[#F5F5F5] rounded-xl outline-none"
                />
                <label className="block w-full p-3 bg-[#F5F5F5] rounded-xl text-center font-semibold cursor-pointer">
                  Upload stall photo
                  <input type="file" accept="image/*" onChange={handleVendorPhotoUpload} className="hidden" />
                </label>
                <button type="submit" className="w-full bg-black text-white font-semibold py-3 rounded-xl">
                  Save changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'vendor_menu' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="border border-neutral-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-base font-bold">Menu items</h3>
                <form onSubmit={handleAddMenuItem} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Item name"
                    value={newMenuItemName}
                    onChange={(e) => setNewMenuItemName(e.target.value)}
                    className="flex-1 p-3 bg-[#F5F5F5] rounded-xl outline-none"
                  />
                  <input
                    type="number"
                    placeholder="₹"
                    value={newMenuItemPrice}
                    onChange={(e) => setNewMenuItemPrice(e.target.value)}
                    className="w-20 p-3 bg-[#F5F5F5] rounded-xl outline-none"
                  />
                  <button type="submit" className="bg-black text-white font-semibold px-4 rounded-xl">
                    Add
                  </button>
                </form>
                <div className="space-y-2">
                  {(managingVendor.menu || []).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-[#F5F5F5] rounded-xl font-semibold">
                      <span>{item.name} — ₹{item.price}</span>
                      <button onClick={() => handleRemoveMenuItem(idx)} className="text-neutral-500 hover:text-black">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-neutral-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-base font-bold">Publish a deal</h3>
                <form onSubmit={handlePublishOffer} className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Offer title (e.g. 2 Extra Golgappe Free)"
                    value={newOfferTitle}
                    onChange={(e) => setNewOfferTitle(e.target.value)}
                    className="w-full p-3 bg-[#F5F5F5] rounded-xl outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Badge (e.g. ₹20 OFF)"
                      value={newOfferDiscount}
                      onChange={(e) => setNewOfferDiscount(e.target.value)}
                      className="p-3 bg-[#F5F5F5] rounded-xl outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Code (e.g. KHAOZI)"
                      value={newOfferCode}
                      onChange={(e) => setNewOfferCode(e.target.value)}
                      className="p-3 bg-[#F5F5F5] rounded-xl outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full bg-black text-white font-semibold py-3 rounded-xl">
                    Publish deal
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'vendor_qr' && (
            <div className="border border-neutral-200 rounded-2xl p-8 text-center max-w-md mx-auto space-y-4">
              <QrCode className="w-24 h-24 mx-auto text-black" />
              <h3 className="text-lg font-bold">{managingVendor.name}</h3>
              <p className="text-xs text-neutral-600">
                Scan to check our live location & today’s menu on KHAOZI.
              </p>
              <button
                onClick={() => window.print()}
                className="bg-black text-white text-xs font-semibold px-6 py-3 rounded-xl"
              >
                Print cart QR poster
              </button>
            </div>
          )}

          {activeTab === 'vendor_stats' && (
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Profile Views', value: managingVendor.profileViews || 0 },
                { label: 'Directions Tapped', value: managingVendor.directionRequests || 0 },
                { label: 'Saved by Foodies', value: managingVendor.followersCount || 0 }
              ].map((stat) => (
                <div key={stat.label} className="border border-neutral-200 rounded-2xl p-5">
                  <p className="text-xs text-neutral-500">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* STALL DETAIL MODAL (CLEAN UBER MONOCHROME SHEET)                     */}
      {/* ==================================================================== */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="relative h-48 bg-neutral-900 shrink-0">
              <img src={selectedVendor.photoUrl} alt={selectedVendor.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <button
                onClick={() => setSelectedVendorId(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <div className="flex items-center gap-2 text-xs font-medium text-white/80 mb-1">
                  <span>{selectedVendor.isOnline !== false ? 'Open now' : 'Offline'}</span>
                  <span>•</span>
                  <span>{selectedVendor.rating} ★</span>
                </div>
                <h3 className="text-xl font-bold">{selectedVendor.name}</h3>
              </div>
            </div>

            <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
              <button
                onClick={() => handleGetDirections(selectedVendor)}
                className="bg-black text-white font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shrink-0 khaozi-capsule-shadow active:scale-95 transition-transform"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Location</span>
              </button>
              {selectedVendor.phone && selectedVendor.phone !== '9000000000' && (
                <>
                  <a
                    href={`tel:+91${selectedVendor.phone.replace(/\D/g, '')}`}
                    className="bg-white border border-neutral-200 hover:border-black text-black font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shrink-0 khaozi-capsule-shadow active:scale-95 transition-all"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/91${selectedVendor.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hi ${selectedVendor.name}, I saw your cart on KHAOZI!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white border border-neutral-200 hover:border-black text-black font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shrink-0 khaozi-capsule-shadow active:scale-95 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </>
              )}
              <button
                onClick={(e) => toggleFollowVendor(selectedVendor.id, e)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0 transition-colors"
              >
                {followedVendorIds.includes(selectedVendor.id) ? 'Saved' : 'Save'}
              </button>
              <button
                onClick={(e) => handleShareStall(selectedVendor, e)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0 transition-colors"
              >
                Share
              </button>
              <button
                onClick={() => setReportModalVendor(selectedVendor)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0 transition-colors"
              >
                Report
              </button>
            </div>

            {/* DRIBBBLE-STYLE SLIDING CAPSULE TABS IN SHEET */}
            <div className="px-5 py-2.5 border-b border-neutral-200 shrink-0">
              <div className="relative grid grid-cols-3 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow text-xs font-semibold">
                <div
                  className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                  style={{
                    width: 'calc((100% - 8px) / 3)',
                    transform: `translateX(${
                      activeSheetTab === 'menu' ? 100 : activeSheetTab === 'reviews' ? 200 : 0
                    }%)`
                  }}
                />
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'menu', label: `Menu (${(selectedVendor.menu || []).length})` },
                  { id: 'reviews', label: `Reviews (${(selectedVendor.reviews || []).length})` }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSheetTab(tab.id)}
                    className={`relative z-10 py-1.5 rounded-full transition-colors duration-300 ${
                      activeSheetTab === tab.id ? 'text-white' : 'text-neutral-400 hover:text-neutral-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {activeSheetTab === 'overview' && (
                <>
                  <div className="space-y-1">
                    <p className="text-neutral-500 font-medium">Location</p>
                    <p className="font-semibold text-sm text-black">{selectedVendor.landmark}</p>
                    <p className="text-neutral-500">
                      {formatFreshness(selectedVendor.lastLocationUpdatedAt, nowMs).text}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-neutral-500 font-medium">Hours</p>
                    <p className="font-semibold text-black">{selectedVendor.openingHours}</p>
                  </div>
                  {selectedVendor.todaysSpecial && (
                    <div className="p-3.5 rounded-xl bg-[#F6F6F6]">
                      <p className="text-neutral-500 font-medium">Today’s special</p>
                      <p className="font-semibold text-black mt-0.5">{selectedVendor.todaysSpecial}</p>
                    </div>
                  )}
                </>
              )}

              {activeSheetTab === 'menu' && (
                <div className="space-y-2">
                  {(selectedVendor.menu || []).map((m, idx) => (
                    <div key={idx} className="flex justify-between p-3.5 rounded-xl bg-[#F6F6F6] font-semibold">
                      <span>{m.name}</span>
                      <span>₹{m.price}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSheetTab === 'reviews' && (
                <div className="space-y-3">
                  <form onSubmit={handleAddCustomerReview} className="space-y-2 bg-[#F6F6F6] p-3.5 rounded-xl">
                    <div className="flex items-center justify-between">
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="bg-white rounded-lg px-2.5 py-1.5 font-semibold"
                      >
                        <option value={5}>5.0 ★</option>
                        <option value={4}>4.0 ★</option>
                        <option value={3}>3.0 ★</option>
                      </select>
                      <label className="cursor-pointer bg-white px-3 py-1.5 rounded-lg font-semibold">
                        {reviewPhotoUrl ? 'Photo attached' : 'Add photo'}
                        <input type="file" accept="image/*" onChange={handleReviewPhotoUpload} className="hidden" />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write a quick review..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="flex-1 bg-white rounded-lg px-3 py-2 outline-none"
                      />
                      <button type="submit" className="bg-black text-white font-semibold px-4 rounded-lg">
                        Post
                      </button>
                    </div>
                  </form>

                  {(selectedVendor.reviews || []).map((rev) => (
                    <div key={rev.id} className="p-3.5 rounded-xl border border-neutral-200 space-y-1.5">
                      <div className="flex items-center justify-between font-semibold">
                        <span>{rev.userName}</span>
                        <span>{rev.rating} ★</span>
                      </div>
                      <p className="text-neutral-600">{rev.comment}</p>
                      {rev.photoUrl && (
                        <img src={rev.photoUrl} alt="Review" className="w-20 h-20 rounded-lg object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUGGEST CART MODAL */}
      {showSuggestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Add a street cart</h3>
              <button onClick={() => setShowSuggestModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSuggestNewStall} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Stall name"
                value={suggestForm.name}
                onChange={(e) => setSuggestForm({ ...suggestForm, name: e.target.value })}
                className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
              />
              <select
                value={suggestForm.category}
                onChange={(e) => setSuggestForm({ ...suggestForm, category: e.target.value })}
                className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
              >
                {FOOD_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Landmark / Chowk"
                value={suggestForm.landmark}
                onChange={(e) => setSuggestForm({ ...suggestForm, landmark: e.target.value })}
                className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
              />
              {/* Dribbble-style Dual Sliding Pill for Veg / Non-Veg */}
              <div className="relative grid grid-cols-2 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow">
                <div
                  className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                  style={{
                    width: 'calc(50% - 4px)',
                    transform: !suggestForm.isVeg ? 'translateX(100%)' : 'translateX(0%)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: true })}
                  className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                    suggestForm.isVeg ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  Pure Veg
                </button>
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: false })}
                  className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                    !suggestForm.isVeg ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  Non-Veg
                </button>
              </div>
              <button type="submit" className="w-full bg-black text-white font-semibold py-3 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform">
                Pin on map
              </button>
            </form>
          </div>
        </div>
      )}

      {/* UBER-CLEAN AUTH & ROLE MODAL */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">
                {session
                  ? session.contact
                  : roleModalView === 'choose'
                  ? 'Account'
                  : roleModalView === 'customer_login'
                  ? 'Sign in'
                  : roleModalView === 'vendor_login'
                  ? 'Vendor sign in'
                  : 'Register cart'}
              </h3>
              <button onClick={() => setShowRoleModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {session ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#F6F6F6] space-y-1">
                  <p className="font-bold text-sm text-black">{session.contact}</p>
                  <p className="text-neutral-500 capitalize">
                    Signed in as {session.role === 'vendor' ? 'Shopkeeper' : 'Customer'}
                  </p>
                </div>

                {/* Dribbble Sliding Capsule Role Switcher (Requires Logout first) */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-neutral-500">Switch account role</p>
                  <div className="relative grid grid-cols-2 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow">
                    <div
                      className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                      style={{
                        width: 'calc(50% - 4px)',
                        transform: session.role === 'vendor' ? 'translateX(100%)' : 'translateX(0%)'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (session.role !== 'customer') setSwitchRoleLogoutWarning(true);
                      }}
                      className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                        session.role === 'customer' ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      As a Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (session.role !== 'vendor') setSwitchRoleLogoutWarning(true);
                      }}
                      className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                        session.role === 'vendor' ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      As a Shopkeeper
                    </button>
                  </div>

                  {switchRoleLogoutWarning && (
                    <div className="p-3.5 rounded-2xl bg-[#F6F6F6] border border-neutral-200 text-neutral-800 space-y-1">
                      <p className="font-bold text-black">Logout required</p>
                      <p className="text-neutral-600">
                        You are currently logged in as {session.role === 'vendor' ? 'a Shopkeeper' : 'a Customer'}. Please log out first to switch to {session.role === 'vendor' ? 'a Customer' : 'a Shopkeeper'} account.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    setSwitchRoleLogoutWarning(false);
                    handleLogout();
                    setRoleModalView(session.role === 'vendor' ? 'customer_login' : 'vendor_login');
                    setShowRoleModal(true);
                  }}
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Login Forms */}
                {roleModalView === 'customer_login' ? (
                  <form onSubmit={handleCustomerLogin} className="space-y-3 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full p-3.5 bg-[#F6F6F6] rounded-xl font-medium outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="flex-1 p-3.5 bg-[#F6F6F6] rounded-xl font-medium outline-none"
                      />
                      <button
                        type="button"
                        onClick={triggerCustomerOtp}
                        className="bg-black text-white font-semibold px-4 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                      >
                        Get OTP
                      </button>
                    </div>
                    {otpSentCode && (
                      <input
                        type="text"
                        maxLength={4}
                        required
                        placeholder={`OTP (${otpSentCode})`}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        className="w-full p-3.5 bg-[#F6F6F6] border border-black rounded-xl font-bold tracking-widest text-center outline-none"
                      />
                    )}
                    <button
                      type="submit"
                      className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                    >
                      Login as Customer
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 text-xs">
                    {vendorSubMode === 'login' ? (
                      <form onSubmit={handleVendorPhoneLogin} className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            placeholder="Shopkeeper mobile (demo: 9876543210)"
                            value={vendorLoginPhone}
                            onChange={(e) => setVendorLoginPhone(e.target.value)}
                            className="flex-1 p-3.5 bg-[#F6F6F6] rounded-xl font-medium outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSendVendorLoginOtp}
                            className="bg-black text-white font-semibold px-4 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                          >
                            Get OTP
                          </button>
                        </div>
                        {vendorLoginOtpSent && (
                          <input
                            type="text"
                            maxLength={4}
                            required
                            placeholder={`OTP (${vendorLoginOtpSent})`}
                            value={vendorLoginOtpInput}
                            onChange={(e) => setVendorLoginOtpInput(e.target.value)}
                            className="w-full p-3.5 bg-[#F6F6F6] border border-black rounded-xl font-bold tracking-widest text-center outline-none"
                          />
                        )}
                        <button
                          type="submit"
                          className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                        >
                          Login as Shopkeeper
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubMode('register')}
                          className="w-full py-1.5 text-center font-semibold text-neutral-500 hover:text-black"
                        >
                          New cart? Register your stall →
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleRegisterStall} className="space-y-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Stall name"
                          value={regForm.name}
                          onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                          className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Owner name"
                            value={regForm.ownerName}
                            onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                            className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                          />
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            placeholder="Mobile number"
                            value={regForm.phone}
                            onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                            className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={handleSendRegisterOtp}
                            className="bg-black text-white font-semibold px-4 py-2 rounded-full khaozi-capsule-shadow"
                          >
                            {regOtpSent ? 'Resend OTP' : 'Send OTP'}
                          </button>
                          {regOtpSent && <span className="font-mono font-bold">OTP: {regOtpSent}</span>}
                        </div>
                        {regOtpSent && (
                          <input
                            type="text"
                            maxLength={4}
                            required
                            placeholder="Enter 4-digit OTP"
                            value={regOtpInput}
                            onChange={(e) => setRegOtpInput(e.target.value)}
                            className="w-full p-3 bg-[#F6F6F6] border border-black rounded-xl font-bold tracking-widest outline-none"
                          />
                        )}
                        <input
                          type="text"
                          required
                          placeholder="Chowk / Metro gate landmark"
                          value={regForm.landmark}
                          onChange={(e) => setRegForm({ ...regForm, landmark: e.target.value })}
                          className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                        />
                        <button
                          type="submit"
                          className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                        >
                          Register & Open Shopkeeper Dashboard
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubMode('login')}
                          className="w-full py-1 text-center font-semibold text-neutral-500 hover:text-black"
                        >
                          ← Back to Shopkeeper login
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* Dribbble Sliding Capsule Below Login: As a Customer | As a Shopkeeper */}
                <div className="pt-2 border-t border-neutral-100">
                  <div className="relative grid grid-cols-2 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow text-xs">
                    <div
                      className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                      style={{
                        width: 'calc(50% - 4px)',
                        transform: roleModalView !== 'customer_login' ? 'translateX(100%)' : 'translateX(0%)'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setRoleModalView('customer_login')}
                      className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                        roleModalView === 'customer_login' ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      As a Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVendorSubMode('login');
                        setRoleModalView('vendor_login');
                      }}
                      className={`relative z-10 py-2 rounded-full font-semibold transition-colors duration-300 ${
                        roleModalView !== 'customer_login' ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      As a Shopkeeper
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REPORT MODAL */}
      {reportModalVendor && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Report an issue</h3>
              <button onClick={() => setReportModalVendor(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full p-3 bg-[#F6F6F6] rounded-lg font-medium"
            >
              <option>Wrong / Old Location</option>
              <option>Stall Closed Today</option>
              <option>Incorrect Prices</option>
            </select>
            <textarea
              rows={2}
              placeholder="Additional notes..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
            />
            <button
              onClick={() => {
                setReportModalVendor(null);
                setReportDetails('');
                showToast('Report submitted');
              }}
              className="w-full bg-black text-white font-semibold py-3 rounded-lg"
            >
              Submit report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
