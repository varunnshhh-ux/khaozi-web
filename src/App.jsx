import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MapPin, Navigation, Search, AlertTriangle, Radio, Utensils,
  X, Crosshair, Heart, Tag, Share2, Users, Trash2, BarChart3,
  Clock, Camera, QrCode, Power, MessageSquarePlus, User, ArrowRight, Globe, ChevronDown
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

const HYGIENE_TAGS = [
  'Filtered Water',
  'Gloves Used',
  'Extra Spicy',
  'Pocket Friendly'
];

const INITIAL_VENDORS = [
  {
    id: 'v_1',
    name: 'Sharma Ji Special Chaat & Golgappe',
    ownerName: 'Rajesh Sharma',
    phone: '9876543210',
    category: 'Golgappe / Pani Puri',
    landmark: 'Metro Gate No. 2, Raja Park Chowk',
    lat: 26.8982,
    lng: 75.8295,
    isVeg: true,
    isOnline: true,
    openingHours: '4:00 PM – 10:30 PM',
    todaysSpecial: 'Hing-Jeera Teekha Pani & Suji Golgappe',
    hygieneTags: ['Filtered Water', 'Gloves Used', 'Pocket Friendly'],
    photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    followersCount: 142,
    crowdStatus: 'Moderate',
    planType: 'FOUNDER_10',
    subscriptionStatus: 'trial_active',
    lastLocationUpdatedAt: Date.now() - 3 * 60 * 1000,
    profileViews: 320,
    directionRequests: 98,
    menu: [
      { name: 'Suji Golgappe (6 pcs)', price: 30 },
      { name: 'Dahi Bhalla Papdi Chaat', price: 60 },
      { name: 'Aloo Tikki Chole', price: 50 }
    ],
    offers: [
      {
        id: 'off_1',
        title: '2 Extra Golgappe Free',
        discount: 'FREE EXTRA',
        code: 'CHATORE',
        description: 'Order 2 plates of Dahi Puri and get 2 extra golgappe free.'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userName: 'Ananya Rathore',
        rating: 5,
        comment: 'Crisp suji golgappe and super clean preparation.',
        photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80',
        createdAt: '20m ago'
      }
    ]
  },
  {
    id: 'v_2',
    name: 'Pahadi Tandoori Momos Express',
    ownerName: 'Tenzin Norbu',
    phone: '9811223344',
    category: 'Momos',
    landmark: 'GT Bazaar Main Gate, Malviya Nagar',
    lat: 26.8549,
    lng: 75.8053,
    isVeg: false,
    isOnline: true,
    openingHours: '5:00 PM – 11:00 PM',
    todaysSpecial: 'Charcoal Chicken & Paneer Tandoori Momos',
    hygieneTags: ['Gloves Used', 'Extra Spicy'],
    photoUrl: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    followersCount: 215,
    crowdStatus: 'Busy',
    planType: 'FOUNDER_10',
    subscriptionStatus: 'trial_active',
    lastLocationUpdatedAt: Date.now() - 8 * 60 * 1000,
    profileViews: 510,
    directionRequests: 174,
    menu: [
      { name: 'Chicken Tandoori Momos (8 pcs)', price: 110 },
      { name: 'Veg Steam Momos (8 pcs)', price: 60 },
      { name: 'Kurkure Momos Platter', price: 120 }
    ],
    offers: [
      {
        id: 'off_2',
        title: '₹20 OFF on Tandoori Platter',
        discount: '₹20 OFF',
        code: 'MOMO20',
        description: 'Valid on evening orders between 5 PM and 9 PM.'
      }
    ],
    reviews: [
      {
        id: 'rev_2',
        userName: 'Rohan Sharma',
        rating: 5,
        comment: 'Best tandoori momos in Malviya Nagar.',
        photoUrl: '',
        createdAt: '1h ago'
      }
    ]
  },
  {
    id: 'v_3',
    name: 'Kullad Chai & Bun Maska Junction',
    ownerName: 'Rameshwar Yadav',
    phone: '9988776655',
    category: 'Chai & Coffee',
    landmark: 'College Gate No. 1, Bapu Nagar',
    lat: 26.8891,
    lng: 75.8021,
    isVeg: true,
    isOnline: true,
    openingHours: '7:00 AM – 10:00 PM',
    todaysSpecial: 'Kesar Adrak Kullad Chai + Double Butter Bun Maska',
    hygieneTags: ['Filtered Water', 'Pocket Friendly'],
    photoUrl: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    followersCount: 310,
    crowdStatus: 'No Wait',
    planType: 'FOUNDER_10',
    subscriptionStatus: 'trial_active',
    lastLocationUpdatedAt: Date.now() - 1 * 60 * 1000,
    profileViews: 440,
    directionRequests: 132,
    menu: [
      { name: 'Adrak Elaichi Kullad Chai', price: 20 },
      { name: 'Amul Butter Bun Maska', price: 35 },
      { name: 'Cold Coffee with Crush', price: 60 }
    ],
    offers: [],
    reviews: []
  }
];

const TRANSLATIONS = {
  EN: {
    discover: 'Live Stalls',
    liveMap: 'Full Map',
    offers: 'Deals',
    saved: 'Saved',
    vendorConsole: 'Vendor',
    heroTitle: 'Street food around you, live.',
    heroSubtitle: 'Real-time locations of moving carts near your metro gate, college, or chowk.',
    locationPlaceholder: 'Your area (Jaipur)',
    searchPlaceholder: 'Search golgappe, momos, chai, or chowk...',
    seeStalls: 'Open full map',
    directions: 'Directions'
  },
  HI: {
    discover: 'लाइव स्टॉल्स',
    liveMap: 'पूरा मैप',
    offers: 'डील्स',
    saved: 'पसंदीदा',
    vendorConsole: 'वेंडर',
    heroTitle: 'आपके आसपास का स्ट्रीट फ़ूड, लाइव।',
    heroSubtitle: 'मेट्रो गेट, कॉलेज या चौक के पास चल रहे ठेलों की ताज़ा लोकेशन।',
    locationPlaceholder: 'आपका इलाका (जयपुर)',
    searchPlaceholder: 'गोलगप्पे, मोमोज, चाय या चौक खोजें...',
    seeStalls: 'पूरा मैप खोलें',
    directions: 'रास्ता देखें'
  }
};

// ============================================================================
// MINIMAL DIETARY INDICATOR (FSSAI-INSPIRED / MONOCHROME COMPATIBLE)
// ============================================================================
function DietaryDot({ mode = 'veg' }) {
  if (mode === 'everything') {
    return (
      <span
        className="w-2.5 h-2.5 rounded-full inline-block shrink-0 border border-black/20"
        style={{ background: 'linear-gradient(90deg, #16A34A 50%, #DC2626 50%)' }}
        title="Veg & Non-Veg"
      />
    );
  }
  if (mode === 'nonveg') {
    return <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 bg-[#DC2626]" title="Non-Veg" />;
  }
  return <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 bg-[#16A34A]" title="Pure Veg" />;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatFreshness(timestamp, nowMs) {
  if (!timestamp) return { text: 'Location pending', isStale: true };
  const diffMins = Math.max(0, Math.floor((nowMs - timestamp) / 60000));
  if (diffMins === 0) return { text: 'Updated just now', isStale: false };
  if (diffMins <= 60) return { text: `Updated ${diffMins}m ago`, isStale: false };
  const hours = Math.floor(diffMins / 60);
  return { text: `Updated ${hours}h ago`, isStale: hours >= 4 };
}

// ============================================================================
// MAIN APPLICATION COMPONENT (UBER MONOCHROME ARCHITECTURE)
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('EN');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toastMessage, setToastMessage] = useState(null);

  // Session & Role
  const [session, setSession] = useState(() => safeStorage.get(SESSION_KEY, null));
  const currentRole = session?.role || 'customer';

  // Active View: 'home' | 'map' | 'offers' | 'saved' | 'vendor_gps' | 'vendor_menu' | 'vendor_qr' | 'vendor_stats'
  const [activeTab, setActiveTab] = useState(() => {
    const savedSession = safeStorage.get(SESSION_KEY, null);
    return savedSession?.role === 'vendor' ? 'vendor_gps' : 'home';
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
  const [locationLabel, setLocationLabel] = useState('Jaipur, IN');
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [followedVendorIds, setFollowedVendorIds] = useState(() =>
    safeStorage.get(FOLLOWS_KEY, ['v_1'])
  );

  // Dietary Preference: 'everything' | 'veg' | 'nonveg'
  const [dietFilter, setDietFilter] = useState('everything');
  const [showDietMenu, setShowDietMenu] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [olaSuggestions, setOlaSuggestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openOnlyFilter, setOpenOnlyFilter] = useState(false);
  const [activeSheetTab, setActiveSheetTab] = useState('overview');

  // Map Refs
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Modals
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleModalView, setRoleModalView] = useState('choose');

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
  const [newMenuItemName, setNewMenuItemName] = useState('');
  const [newMenuItemPrice, setNewMenuItemPrice] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState('');
  const [newOfferCode, setNewOfferCode] = useState('');

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.EN[key] || key;

  const showToast = (text, type = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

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
            searchQuery.trim()
          )}&location=${userLocation.lat},${userLocation.lng}&api_key=${OLA_MAPS_API_KEY}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (Array.isArray(data?.predictions)) {
          setOlaSuggestions(data.predictions.slice(0, 4));
        }
      } catch {
        // Ignore
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, userLocation.lat, userLocation.lng]);

  // Initialize Clean Monochrome Uber-Style Leaflet Map on 'map' view
  useEffect(() => {
    if (!mapReady || !window.L || activeTab !== 'map' || !mapContainerRef.current) return;

    const L = window.L;
    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.lat, userLocation.lng],
        zoom: 14,
        zoomControl: false
      });

      // Clean OpenStreetMap Tiles with CSS grayscale filter for sleek Uber Monochrome Map look
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
        className: 'khaozi-mono-tiles'
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      leafletMapRef.current = map;
    }

    const map = leafletMapRef.current;
    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    // Uber-style solid black ring with white center dot for user
    const userIcon = L.divIcon({
      className: 'khaozi-user-pin',
      html: `<div style="width:18px;height:18px;background:#000000;border:4px solid #FFFFFF;border-radius:9999px;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(map);
    }

    // Uber-style Sharp Black & White Pill Pins
    processedVendors.forEach((vendor) => {
      const isOnline = vendor.isOnline !== false;
      const isSelected = selectedVendorId === vendor.id;
      const bg = !isOnline ? '#757575' : isSelected ? '#FFFFFF' : '#000000';
      const text = isSelected ? '#000000' : '#FFFFFF';
      const border = isSelected ? '2px solid #000000' : '1.5px solid #FFFFFF';
      const shortName = vendor.name.length > 20 ? `${vendor.name.slice(0, 19)}…` : vendor.name;

      const pinHtml = `
        <div style="display:inline-flex;align-items:center;gap:6px;background:${bg};color:${text};border:${border};padding:6px 10px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.22);font-family:'Inter',sans-serif;white-space:nowrap;cursor:pointer;">
          <span style="width:7px;height:7px;border-radius:9999px;background:${vendor.isVeg ? '#16A34A' : '#DC2626'};flex-shrink:0;"></span>
          <span style="font-size:11px;font-weight:700;letter-spacing:-0.01em;">${shortName}</span>
          <span style="font-size:10px;font-weight:600;opacity:0.8;">${vendor.rating}★</span>
        </div>
      `;

      const stallIcon = L.divIcon({
        className: 'khaozi-uber-pin',
        html: pinHtml,
        iconSize: [165, 32],
        iconAnchor: [82, 16]
      });

      const marker = L.marker([vendor.lat, vendor.lng], { icon: stallIcon });
      marker.on('click', () => {
        setSelectedVendorId(vendor.id);
        setActiveSheetTab('overview');
        updateVendorInDB(vendor.id, { profileViews: (vendor.profileViews || 0) + 1 });
        map.flyTo([vendor.lat, vendor.lng], 15, { duration: 0.45 });
      });
      marker.addTo(markersLayer);
    });

    setTimeout(() => map.invalidateSize(), 100);
  }, [mapReady, activeTab, processedVendors, userLocation, selectedVendorId]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        userMarkerRef.current = null;
      }
    };
  }, [activeTab]);

  const allOffers = useMemo(() => {
    const list = [];
    vendors.forEach((v) => {
      (v.offers || []).forEach((o) => list.push({ ...o, vendor: v }));
    });
    return list;
  }, [vendors]);

  // GPS Location
  const triggerDeviceLocationAccess = (onDone) => {
    if (!navigator.geolocation) {
      setUserLocation({ lat: 26.8982, lng: 75.8295 });
      setLocationLabel('Raja Park, Jaipur');
      if (onDone) onDone();
      return;
    }
    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(nextLoc);
        setLocationLabel('Current GPS Location');
        setIsLocatingUser(false);
        if (leafletMapRef.current) {
          leafletMapRef.current.flyTo([nextLoc.lat, nextLoc.lng], 14, { duration: 0.5 });
        }
        showToast('Live GPS location updated');
        if (onDone) onDone();
      },
      () => {
        setUserLocation({ lat: 26.8982, lng: 75.8295 });
        setLocationLabel('Jaipur, IN');
        setIsLocatingUser(false);
        showToast('Using Jaipur central location');
        if (onDone) onDone();
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  // Auth & Actions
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
    setActiveTab('home');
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
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* LEFT: CLEAN BRAND WORDMARK + MINIMAL TABS */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => setActiveTab(currentRole === 'vendor' ? 'vendor_gps' : 'home')}
              className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-black"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-black inline-block" />
              <span>KHAOZI</span>
            </button>

            <nav className="hidden md:flex items-center gap-1.5">
              {currentRole === 'vendor' ? (
                <>
                  {[
                    { id: 'vendor_gps', label: 'Store & GPS' },
                    { id: 'vendor_menu', label: 'Menu & Deals' },
                    { id: 'vendor_qr', label: 'QR Poster' },
                    { id: 'vendor_stats', label: 'Insights' },
                    { id: 'map', label: 'Live Map' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        activeTab === item.id
                          ? 'bg-black text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {[
                    { id: 'home', label: t('discover') },
                    { id: 'map', label: t('liveMap') },
                    { id: 'offers', label: t('offers') },
                    { id: 'saved', label: `${t('saved')}${followedVendorIds.length ? ` (${followedVendorIds.length})` : ''}` }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        activeTab === item.id
                          ? 'bg-black text-white'
                          : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </>
              )}
            </nav>
          </div>

          {/* RIGHT: DIETARY FILTER, LANGUAGE, AUTH */}
          <div className="flex items-center gap-2">
            {/* Minimal Dietary Selector */}
            <div className="relative">
              <button
                onClick={() => setShowDietMenu(!showDietMenu)}
                className="px-3 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-black hover:bg-neutral-100 flex items-center gap-2 transition-colors"
                title="Dietary Preference"
              >
                <DietaryDot mode={dietFilter} />
                <span className="hidden sm:inline">
                  {dietFilter === 'veg' ? 'Veg only' : dietFilter === 'nonveg' ? 'Non-veg' : 'All'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
              </button>

              {showDietMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDietMenu(false)} />
                  <div className="absolute right-0 mt-2 w-44 bg-white text-black rounded-xl shadow-xl border border-neutral-200 py-1.5 z-50 text-xs font-medium">
                    {[
                      { id: 'veg', label: 'Veg only' },
                      { id: 'nonveg', label: 'Non-veg only' },
                      { id: 'everything', label: 'Everything' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setDietFilter(opt.id);
                          setShowDietMenu(false);
                          showToast(`Showing: ${opt.label}`);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-neutral-100 flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          <DietaryDot mode={opt.id} />
                          <span>{opt.label}</span>
                        </span>
                        {dietFilter === opt.id && <span className="font-bold">✓</span>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setLang(lang === 'EN' ? 'HI' : 'EN')}
              className="px-2.5 py-2 rounded-lg text-xs font-semibold text-neutral-600 hover:bg-neutral-100 hover:text-black flex items-center gap-1 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang}</span>
            </button>

            {session ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setRoleModalView('choose');
                    setShowRoleModal(true);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-black hover:bg-neutral-100"
                >
                  {session.contact.split(' ')[0]}
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-black text-white hover:bg-neutral-800 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setRoleModalView('customer_login');
                    setShowRoleModal(true);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setRoleModalView('choose');
                    setShowRoleModal(true);
                  }}
                  className="bg-black text-white hover:bg-neutral-800 px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                >
                  For Vendors
                </button>
              </div>
            )}
          </div>
        </div>

        {/* MOBILE SUB-NAV */}
        <div className="flex md:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto no-scrollbar text-xs">
          {(currentRole === 'vendor'
            ? [
                { id: 'vendor_gps', label: 'Store & GPS' },
                { id: 'vendor_menu', label: 'Menu & Deals' },
                { id: 'vendor_qr', label: 'QR Poster' },
                { id: 'vendor_stats', label: 'Stats' },
                { id: 'map', label: 'Live Map' }
              ]
            : [
                { id: 'home', label: t('discover') },
                { id: 'map', label: t('liveMap') },
                { id: 'offers', label: t('offers') },
                { id: 'saved', label: t('saved') }
              ]
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap ${
                activeTab === item.id ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: ORIGINAL KHAOZI MINIMAL MONOCHROME DISCOVERY                 */}
      {/* ==================================================================== */}
      {(activeTab === 'home' || activeTab === 'saved') && (
        <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
          {/* COMPACT, AIRY SEARCH & LOCATION HEADER */}
          <section className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700">
              <span className="w-2 h-2 rounded-full bg-black animate-pulse" />
              <span>
                {activeTab === 'saved'
                  ? `${processedVendors.length} saved carts`
                  : `${processedVendors.filter((v) => v.isOnline !== false).length} carts live in ${locationLabel}`}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-black leading-[1.12]">
              {activeTab === 'saved' ? 'Your saved street carts.' : t('heroTitle')}
            </h1>

            {activeTab === 'home' && (
              <>
                <p className="text-sm sm:text-base text-neutral-600 max-w-xl leading-relaxed">
                  {t('heroSubtitle')}
                </p>

                {/* SINGLE SLEEK SEARCH BAR + GPS BUTTON */}
                <div className="relative pt-1">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="flex-1 flex items-center gap-3 bg-[#F5F5F5] focus-within:bg-white focus-within:ring-2 focus-within:ring-black rounded-xl px-4 py-3.5 transition-all">
                      <Search className="w-4 h-4 text-neutral-500 shrink-0" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        className="flex-1 bg-transparent text-sm font-medium text-black outline-none placeholder:text-neutral-500"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setOlaSuggestions([]);
                          }}
                          className="text-neutral-400 hover:text-black"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => triggerDeviceLocationAccess()}
                      className="px-4 py-3.5 rounded-xl border border-neutral-200 hover:border-black bg-white text-black text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
                    >
                      <Crosshair className={`w-4 h-4 ${isLocatingUser ? 'animate-spin' : ''}`} />
                      <span>{isLocatingUser ? 'Locating...' : 'Near me'}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('map')}
                      className="px-6 py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>{t('seeStalls')}</span>
                    </button>
                  </div>

                  {/* OLA MAPS PLACE AUTOCOMPLETE DROPDOWN */}
                  {olaSuggestions.length > 0 && (
                    <div className="mt-2 bg-white text-black rounded-xl shadow-xl border border-neutral-200 overflow-hidden">
                      {olaSuggestions.map((place, idx) => (
                        <button
                          key={place.place_id || idx}
                          onClick={() => {
                            const lat = place.geometry?.location?.lat;
                            const lng = place.geometry?.location?.lng;
                            if (lat && lng) setUserLocation({ lat, lng });
                            const main = place.structured_formatting?.main_text || place.description || '';
                            setLocationLabel(main);
                            setSearchQuery('');
                            setOlaSuggestions([]);
                            setActiveTab('map');
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-neutral-100 border-b last:border-b-0 border-neutral-100 flex items-center gap-3 text-xs"
                        >
                          <MapPin className="w-4 h-4 shrink-0 text-neutral-500" />
                          <div>
                            <p className="font-semibold">
                              {place.structured_formatting?.main_text || place.description}
                            </p>
                            {place.structured_formatting?.secondary_text && (
                              <p className="text-neutral-500">{place.structured_formatting.secondary_text}</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {/* CLEAN CATEGORY FILTER STRIP */}
          <section className="space-y-6">
            {activeTab === 'home' && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-neutral-200">
                <button
                  onClick={() => setOpenOnlyFilter(!openOnlyFilter)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap mb-2 ${
                    openOnlyFilter
                      ? 'bg-black text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  Open now
                </button>
                {FOOD_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap mb-2 ${
                      selectedCategory === cat
                        ? 'bg-black text-white'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* CLEAN MONOCHROME STALL GRID */}
            {processedVendors.length === 0 ? (
              <div className="border border-neutral-200 rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-black">No carts match your current filter.</p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setOpenOnlyFilter(false);
                    setDietFilter('everything');
                    setSearchQuery('');
                    setActiveTab('home');
                  }}
                  className="bg-black text-white text-xs font-semibold px-4 py-2.5 rounded-lg"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                        <div className="relative h-48 bg-neutral-100 overflow-hidden">
                          <img
                            src={v.photoUrl}
                            alt={v.name}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md text-[11px] font-semibold text-black flex items-center gap-1.5">
                            <DietaryDot mode={v.isVeg ? 'veg' : 'nonveg'} />
                            <span>{isOnline ? 'Open' : 'Offline'}</span>
                          </div>
                          <div className="absolute top-3 right-3 bg-black text-white px-2.5 py-1 rounded-md text-[11px] font-semibold">
                            {v.rating} ★
                          </div>
                        </div>

                        <div className="p-5 space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            {v.category}
                          </p>
                          <h3 className="text-base font-bold text-black leading-snug">{v.name}</h3>
                          <p className="text-xs text-neutral-600 line-clamp-1">{v.landmark}</p>
                          {v.distanceKm !== null && (
                            <p className="text-xs text-neutral-500 pt-1">
                              {v.distanceKm.toFixed(1)} km away • {v.freshness.text}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-neutral-100 flex items-center justify-between">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVendorId(v.id);
                            setActiveSheetTab('menu');
                          }}
                          className="text-xs font-semibold text-neutral-700 hover:text-black"
                        >
                          View menu ({(v.menu || []).length})
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGetDirections(v);
                          }}
                          className="bg-black text-white hover:bg-neutral-800 text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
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
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: FULL-SCREEN GRAYSCALE LIVE MAP                               */}
      {/* ==================================================================== */}
      {activeTab === 'map' && (
        <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-neutral-100">
          <div ref={mapContainerRef} className="absolute inset-0 z-0" />

          {/* Floating Top Controls */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2 bg-white border border-neutral-200 shadow-lg rounded-xl px-3.5 py-2.5 w-full sm:w-80">
              <Search className="w-4 h-4 text-neutral-500 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter carts on map..."
                className="flex-1 text-xs font-medium bg-transparent outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')}>
                  <X className="w-3.5 h-3.5 text-neutral-500" />
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                onClick={() => triggerDeviceLocationAccess()}
                className="bg-white border border-neutral-200 hover:border-black shadow-lg px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Crosshair className={`w-3.5 h-3.5 ${isLocatingUser ? 'animate-spin' : ''}`} />
                <span>My GPS</span>
              </button>
              <button
                onClick={() => setShowSuggestModal(true)}
                className="bg-black text-white shadow-lg px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Spot a cart</span>
              </button>
            </div>
          </div>

          {/* Bottom Horizontal Cart Cards */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {processedVendors.map((v) => (
              <div
                key={v.id}
                onClick={() => {
                  setSelectedVendorId(v.id);
                  setActiveSheetTab('overview');
                  if (leafletMapRef.current) {
                    leafletMapRef.current.flyTo([v.lat, v.lng], 15, { duration: 0.4 });
                  }
                }}
                className={`min-w-[270px] bg-white border rounded-xl p-3.5 shadow-lg cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  selectedVendorId === v.id ? 'border-black ring-1 ring-black' : 'border-neutral-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                    <DietaryDot mode={v.isVeg ? 'veg' : 'nonveg'} />
                    <span>{v.isOnline !== false ? 'Open' : 'Offline'}</span>
                    <span>•</span>
                    <span>{v.distanceKm ? `${v.distanceKm.toFixed(1)} km` : v.category}</span>
                  </div>
                  <p className="font-bold text-xs text-black truncate mt-0.5">{v.name}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{v.landmark}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGetDirections(v);
                  }}
                  className="bg-black text-white p-2.5 rounded-lg shrink-0"
                  title="Directions"
                >
                  <Navigation className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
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
                <h3 className="text-base font-bold">Broadcast live cart location</h3>
                <p className="text-neutral-600">
                  Update your exact chowk or metro gate pin so nearby customers can find your cart.
                </p>
                <input
                  type="text"
                  placeholder={`Landmark (current: ${managingVendor.landmark})`}
                  value={vendorLandmarkInput}
                  onChange={(e) => setVendorLandmarkInput(e.target.value)}
                  className="w-full p-3 bg-[#F5F5F5] rounded-xl outline-none"
                />
                <button
                  onClick={() => handleVendorImHereBroadcast(managingVendor)}
                  disabled={isBroadcastingGps}
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
                >
                  <Radio className="w-4 h-4" />
                  <span>{isBroadcastingGps ? 'Updating GPS...' : "I'm Here — Pin Live GPS"}</span>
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
                  <DietaryDot mode={selectedVendor.isVeg ? 'veg' : 'nonveg'} />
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
                className="bg-black text-white font-semibold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shrink-0"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{t('directions')}</span>
              </button>
              <button
                onClick={(e) => toggleFollowVendor(selectedVendor.id, e)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0"
              >
                {followedVendorIds.includes(selectedVendor.id) ? 'Saved' : 'Save'}
              </button>
              <button
                onClick={(e) => handleShareStall(selectedVendor, e)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0"
              >
                Share
              </button>
              <button
                onClick={() => setReportModalVendor(selectedVendor)}
                className="bg-[#F6F6F6] hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-full text-xs shrink-0"
              >
                Report
              </button>
            </div>

            <div className="flex border-b border-neutral-200 px-5 shrink-0 text-xs font-semibold">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'menu', label: `Menu (${(selectedVendor.menu || []).length})` },
                { id: 'reviews', label: `Reviews (${(selectedVendor.reviews || []).length})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSheetTab(tab.id)}
                  className={`flex-1 py-3 border-b-2 transition-colors ${
                    activeSheetTab === tab.id ? 'border-black text-black' : 'border-transparent text-neutral-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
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
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: true })}
                  className={`flex-1 py-2.5 rounded-lg font-semibold ${
                    suggestForm.isVeg ? 'bg-black text-white' : 'bg-[#F6F6F6] text-black'
                  }`}
                >
                  Pure Veg
                </button>
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: false })}
                  className={`flex-1 py-2.5 rounded-lg font-semibold ${
                    !suggestForm.isVeg ? 'bg-black text-white' : 'bg-[#F6F6F6] text-black'
                  }`}
                >
                  Non-Veg
                </button>
              </div>
              <button type="submit" className="w-full bg-black text-white font-semibold py-3 rounded-lg">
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
                {roleModalView === 'choose'
                  ? 'Continue to KHAOZI'
                  : roleModalView === 'customer_login'
                  ? 'Sign in as customer'
                  : roleModalView === 'vendor_login'
                  ? 'Vendor sign in'
                  : 'Register your cart'}
              </h3>
              <button onClick={() => setShowRoleModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {roleModalView === 'choose' && (
              <div className="space-y-3">
                <button
                  onClick={() => setRoleModalView('customer_login')}
                  className="w-full p-4 rounded-xl bg-[#F6F6F6] hover:bg-neutral-200 text-left flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="font-bold text-sm">Customer account</p>
                    <p className="text-xs text-neutral-600 mt-0.5">Save carts and get live directions</p>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setRoleModalView('vendor_register')}
                  className="w-full p-4 rounded-xl bg-black text-white hover:bg-neutral-800 text-left flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="font-bold text-sm">Register a street cart</p>
                    <p className="text-xs text-white/70 mt-0.5">
                      {foundingSlotsRemaining > 0
                        ? `Free for 3 months (${foundingSlotsRemaining} founding spots left)`
                        : '₹399/month vendor dashboard'}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setRoleModalView('vendor_login')}
                  className="w-full py-2.5 text-xs font-semibold text-neutral-600 hover:text-black"
                >
                  Already registered? Sign in to vendor dashboard →
                </button>
              </div>
            )}

            {roleModalView === 'customer_login' && (
              <form onSubmit={handleCustomerLogin} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-3.5 bg-[#F6F6F6] rounded-lg font-medium outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Mobile number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="flex-1 p-3.5 bg-[#F6F6F6] rounded-lg font-medium outline-none"
                  />
                  <button
                    type="button"
                    onClick={triggerCustomerOtp}
                    className="bg-black text-white font-semibold px-4 rounded-lg"
                  >
                    {otpSentCode ? 'Resend' : 'Get OTP'}
                  </button>
                </div>
                {otpSentCode && (
                  <input
                    type="text"
                    maxLength={4}
                    required
                    placeholder={`Enter OTP (${otpSentCode})`}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="w-full p-3.5 bg-[#F6F6F6] border border-black rounded-lg font-bold tracking-widest text-center outline-none"
                  />
                )}
                <button type="submit" className="w-full bg-black text-white font-semibold py-3.5 rounded-lg">
                  Continue
                </button>
              </form>
            )}

            {roleModalView === 'vendor_login' && (
              <form onSubmit={handleVendorPhoneLogin} className="space-y-3 text-xs">
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Registered mobile (demo: 9876543210)"
                    value={vendorLoginPhone}
                    onChange={(e) => setVendorLoginPhone(e.target.value)}
                    className="flex-1 p-3.5 bg-[#F6F6F6] rounded-lg font-medium outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendVendorLoginOtp}
                    className="bg-black text-white font-semibold px-4 rounded-lg"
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
                    className="w-full p-3.5 bg-[#F6F6F6] border border-black rounded-lg font-bold tracking-widest text-center outline-none"
                  />
                )}
                <button type="submit" className="w-full bg-black text-white font-semibold py-3.5 rounded-lg">
                  Open dashboard
                </button>
              </form>
            )}

            {roleModalView === 'vendor_register' && (
              <form onSubmit={handleRegisterStall} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Stall name"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Owner name"
                    value={regForm.ownerName}
                    onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                    className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Mobile number"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleSendRegisterOtp}
                    className="bg-black text-white font-semibold px-4 py-2 rounded-lg"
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
                    className="w-full p-3 bg-[#F6F6F6] border border-black rounded-lg font-bold tracking-widest outline-none"
                  />
                )}
                <input
                  type="text"
                  required
                  placeholder="Chowk / Metro gate landmark"
                  value={regForm.landmark}
                  onChange={(e) => setRegForm({ ...regForm, landmark: e.target.value })}
                  className="w-full p-3 bg-[#F6F6F6] rounded-lg outline-none"
                />
                <button type="submit" className="w-full bg-black text-white font-semibold py-3.5 rounded-lg">
                  Complete registration
                </button>
              </form>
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
