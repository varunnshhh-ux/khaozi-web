import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MapPin, Navigation,
  Search, AlertTriangle, Radio, Sparkles, Utensils,
  X, Crosshair, Heart, Tag,
  Share2, Compass, Users, Trash2, Eye, BarChart3,
  Clock, Camera, QrCode, Power, MessageSquarePlus, User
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
    if (typeof window !== 'undefined' && window.__OLA_MAPS_API_KEY__) {
      return window.__OLA_MAPS_API_KEY__;
    }
    if (typeof process !== 'undefined' && process.env?.VITE_OLA_MAPS_API_KEY) {
      return process.env.VITE_OLA_MAPS_API_KEY;
    }
  } catch {
    // Ignore environment access issues in sandboxed previews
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
      // Ignore storage errors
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
  { name: 'All', emoji: '🍽️' },
  { name: 'Golgappe / Pani Puri', emoji: '🫧' },
  { name: 'Chaat', emoji: '🥙' },
  { name: 'Momos', emoji: '🥟' },
  { name: 'Chowmein / Chinese', emoji: '🍜' },
  { name: 'Chai & Coffee', emoji: '☕' },
  { name: 'Rolls', emoji: '🌯' },
  { name: 'Paratha', emoji: '🫓' },
  { name: 'Dosa / Idli', emoji: '🥞' }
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
    todaysSpecial: 'Aaj Special Hing-Jeera Teekha Pani & Suji Golgappe!',
    hygieneTags: ['Filtered Water', 'Gloves Used', 'Pocket Friendly'],
    photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    followersCount: 142,
    crowdStatus: 'Thodi Bheed',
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
        title: '2 Extra Golgappe Free!',
        discount: 'FREE EXTRA',
        code: 'CHATORE',
        description: 'Order 2 plates of Dahi Puri and get 2 extra golgappe free!'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userName: 'Ananya Rathore',
        rating: 5,
        comment: 'Teekha pani ekdum kadak hai aur gloves pehen kar serve karte hain!',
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
    todaysSpecial: 'Smoky Charcoal Chicken & Paneer Tandoori Momos',
    hygieneTags: ['Gloves Used', 'Extra Spicy'],
    photoUrl: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    followersCount: 215,
    crowdStatus: 'Full Rush',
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
        comment: 'Red chutney aur tandoori flavour best in Malviya Nagar!',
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
    todaysSpecial: 'Fresh Kesar Adrak Kullad Chai + Double Amul Bun Maska',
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
    discover: 'Live Map',
    offers: 'Offers',
    saved: 'Saved',
    profile: 'My Profile',
    liveBroadcast: 'Store & GPS',
    menuOffers: 'Menu & Special',
    qrPoster: 'QR Poster',
    analyticsPlan: 'Stats & Plan',
    customerPreview: 'Live Map View',
    searchPlaceholder: 'Search golgappe, momos, chai or chowk...',
    raastaDekho: 'Directions',
    reportStall: 'Report Issue'
  },
  HI: {
    discover: 'लाइव मैप',
    offers: 'ऑफ़र्स',
    saved: 'पसंदीदा',
    profile: 'प्रोफ़ाइल',
    liveBroadcast: 'दुकान और GPS',
    menuOffers: 'मेनू और स्पेशल',
    qrPoster: 'QR पोस्टर',
    analyticsPlan: 'रिपोर्ट और प्लान',
    customerPreview: 'मैप देखें',
    searchPlaceholder: 'गोलगप्पे, मोमोज, चाय या चौक खोजें...',
    raastaDekho: 'रास्ता देखो',
    reportStall: 'शिकायत करें'
  }
};

// ============================================================================
// DIETARY CIRCLE BADGE COMPONENT (GREEN / RED / SPLIT GREEN+RED)
// ============================================================================
function DietaryDot({ mode = 'veg', size = 'sm' }) {
  const dim = size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3';
  if (mode === 'everything') {
    return (
      <span
        className={`${dim} rounded-full inline-block shrink-0 border border-stone-800/30 shadow-xs`}
        style={{ background: 'linear-gradient(90deg, #16A34A 50%, #DC2626 50%)' }}
        title="Everything (Veg & Non-Veg)"
      />
    );
  }
  if (mode === 'nonveg') {
    return (
      <span
        className={`${dim} rounded-full inline-block shrink-0 bg-[#DC2626] border border-red-800/30`}
        title="Non-Veg"
      />
    );
  }
  return (
    <span
      className={`${dim} rounded-full inline-block shrink-0 bg-[#16A34A] border border-emerald-800/30`}
      title="Pure Veg"
    />
  );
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
  if (diffMins === 0) return { text: 'Live just now', isStale: false };
  if (diffMins <= 60) return { text: `Live ${diffMins}m ago`, isStale: false };
  const hours = Math.floor(diffMins / 60);
  return { text: `Updated ${hours}h ago`, isStale: hours >= 4 };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('EN');
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toastMessage, setToastMessage] = useState(null);

  // Role-Based Session
  const [session, setSession] = useState(() => safeStorage.get(SESSION_KEY, null));
  const currentRole = session?.role || 'customer';

  // Active Tab
  const [activeTab, setActiveTab] = useState(() => {
    const savedSession = safeStorage.get(SESSION_KEY, null);
    return savedSession?.role === 'vendor' ? 'vendor_gps' : 'discover';
  });

  // Vendors State
  const [vendors, setVendors] = useState(() => {
    const saved = safeStorage.get(STORAGE_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    safeStorage.set(STORAGE_KEY, INITIAL_VENDORS);
    return INITIAL_VENDORS;
  });

  // Geolocation & Customer Follows
  const [userLocation, setUserLocation] = useState({ lat: 26.885, lng: 75.815 });
  const [hasRealGps, setHasRealGps] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [followedVendorIds, setFollowedVendorIds] = useState(() =>
    safeStorage.get(FOLLOWS_KEY, ['v_1'])
  );

  // Dietary Preference Mode: 'everything' | 'veg' | 'nonveg'
  const [dietFilter, setDietFilter] = useState('everything');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Customer Filtering & Map/List Drawer Mode
  const [searchQuery, setSearchQuery] = useState('');
  const [olaSuggestions, setOlaSuggestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openOnlyFilter, setOpenOnlyFilter] = useState(false);
  const [showListDrawer, setShowListDrawer] = useState(false);
  const [activeSheetTab, setActiveSheetTab] = useState('overview');

  // Interactive Leaflet Map Refs
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Modals & Onboarding States
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleModalView, setRoleModalView] = useState('choose');

  // Customer Onboarding Fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerArea, setCustomerArea] = useState('');
  const [customerLocationConsent, setCustomerLocationConsent] = useState(true);
  const [otpSentCode, setOtpSentCode] = useState('');
  const [otpInput, setOtpInput] = useState('');

  // Vendor Login Fields
  const [vendorLoginPhone, setVendorLoginPhone] = useState('');
  const [vendorLoginOtpSent, setVendorLoginOtpSent] = useState('');
  const [vendorLoginOtpInput, setVendorLoginOtpInput] = useState('');

  // Vendor Registration Form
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

  // Customer Review & Photo Proof Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotoUrl, setReviewPhotoUrl] = useState('');

  // Crowdsource "Suggest a Stall" Modal
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [suggestForm, setSuggestForm] = useState({
    name: '',
    category: 'Golgappe / Pani Puri',
    landmark: '',
    isVeg: true
  });

  // Pending direction & Report modal
  const [pendingDirectionVendor, setPendingDirectionVendor] = useState(null);
  const [reportModalVendor, setReportModalVendor] = useState(null);
  const [reportReason, setReportReason] = useState('Wrong / Old Location');
  const [reportDetails, setReportDetails] = useState('');

  // Vendor Console States
  const [managingVendorId, setManagingVendorId] = useState(() => session?.vendorId || 'v_1');
  const [vendorLandmarkInput, setVendorLandmarkInput] = useState('');
  const [vendorHoursInput, setVendorHoursInput] = useState('');
  const [vendorSpecialInput, setVendorSpecialInput] = useState('');
  const [vendorPhotoInput, setVendorPhotoInput] = useState('');
  const [isBroadcastingGps, setIsBroadcastingGps] = useState(false);
  const [newMenuItemName, setNewMenuItemName] = useState('');
  const [newMenuItemPrice, setNewMenuItemPrice] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState('');
  const [newOfferCode, setNewOfferCode] = useState('');
  const [newOfferDesc, setNewOfferDesc] = useState('');

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.EN[key] || key;

  const showToast = (text, type = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Load Google Fonts (Fraunces + Plus Jakarta Sans) & Leaflet CSS/JS dynamically
  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (!document.getElementById('khaozi-indian-fonts')) {
      const fontLink = document.createElement('link');
      fontLink.id = 'khaozi-indian-fonts';
      fontLink.rel = 'stylesheet';
      fontLink.href =
        'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';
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

  // Multi-tab BroadcastChannel sync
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

  const foundingStallsCount = useMemo(
    () => vendors.filter((v) => v.planType === 'FOUNDER_10').length,
    [vendors]
  );
  const foundingSlotsRemaining = Math.max(0, 10 - foundingStallsCount);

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
      .map((v) => {
        const distanceKm = userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, v.lat, v.lng)
          : null;
        return {
          ...v,
          distanceKm,
          freshness: formatFreshness(v.lastLocationUpdatedAt, nowMs)
        };
      });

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

  // ==========================================================================
  // OLA MAPS PLACE AUTOCOMPLETE (WHEN SEARCHING AREA / CHOWK)
  // ==========================================================================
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
        // Ignore abort/network errors
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, userLocation.lat, userLocation.lng]);

  // ==========================================================================
  // INITIALIZE & SYNC FULL-SCREEN MAP (OLA MAPS API + FALLBACK)
  // ==========================================================================
  useEffect(() => {
    if (!mapReady || !window.L || activeTab !== 'discover' || !mapContainerRef.current) return;

    const L = window.L;
    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.lat, userLocation.lng],
        zoom: 14,
        zoomControl: false
      });

      const tileUrl = OLA_MAPS_API_KEY
        ? `https://api.olamaps.io/tiles/v1/styles/default-light-standard/{z}/{x}/{y}.png?api_key=${OLA_MAPS_API_KEY}`
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        attribution: OLA_MAPS_API_KEY ? '&copy; Ola Maps' : '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19
      });

      tileLayer.on('tileerror', () => {
        if (OLA_MAPS_API_KEY && tileLayer._url !== 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png') {
          tileLayer.setUrl('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png');
        }
      });

      tileLayer.addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      leafletMapRef.current = map;
    }

    const map = leafletMapRef.current;
    const markersLayer = markersLayerRef.current;
    markersLayer.clearLayers();

    // Google Maps Blue Dot with Accuracy Halo
    const userIcon = L.divIcon({
      className: 'khaozi-user-pin',
      html: `<div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:36px;height:36px;border-radius:9999px;background:rgba(26,115,232,0.18);"></div>
        <div style="width:16px;height:16px;background:#1A73E8;border:3px solid #FFFFFF;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
      </div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(map);
    }

    // Authentic Google Maps Teardrop Pin + Side Place Label (Name + ★ Rating + Veg/Non-Veg Dot)
    processedVendors.forEach((vendor) => {
      const isOnline = vendor.isOnline !== false;
      const isSelected = selectedVendorId === vendor.id;
      const pinBg = !isOnline ? '#9CA3AF' : isSelected ? '#B91C1C' : '#EA4335';
      const dietColor = vendor.isVeg ? '#16A34A' : '#DC2626';
      const shortName = vendor.name.length > 22 ? `${vendor.name.slice(0, 21)}…` : vendor.name;

      const pinHtml = `
        <div style="display:flex;align-items:center;gap:6px;cursor:pointer;transform:${isSelected ? 'scale(1.12)' : 'scale(1)'};transition:transform 0.15s;font-family:'Plus Jakarta Sans',sans-serif;">
          <div style="position:relative;width:30px;height:36px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg viewBox="0 0 32 40" width="30" height="36" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,0.32));">
              <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 24 16 24s16-12 16-24C32 7.16 24.84 0 16 0z" fill="${pinBg}" stroke="#FFFFFF" stroke-width="2"/>
            </svg>
            <span style="position:absolute;top:7px;width:12px;height:12px;border-radius:9999px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;">
              <span style="width:7px;height:7px;border-radius:9999px;background:${dietColor};"></span>
            </span>
          </div>
          <div style="text-shadow:0 1px 3px #FFFFFF, 0 -1px 3px #FFFFFF, 1px 0 3px #FFFFFF, -1px 0 3px #FFFFFF;line-height:1.15;max-width:140px;">
            <div style="font-size:11px;font-weight:800;color:${isOnline ? '#1C1917' : '#6B7280'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${shortName}
            </div>
            <div style="font-size:10px;font-weight:800;color:#B45309;display:flex;align-items:center;gap:3px;">
              <span>${vendor.rating} ★</span>
              <span style="color:${isOnline ? '#15803D' : '#DC2626'};font-weight:700;">• ${isOnline ? 'Open' : 'Closed'}</span>
            </div>
          </div>
        </div>
      `;

      const stallIcon = L.divIcon({
        className: 'khaozi-gmaps-pin',
        html: pinHtml,
        iconSize: [175, 38],
        iconAnchor: [15, 36]
      });

      const marker = L.marker([vendor.lat, vendor.lng], { icon: stallIcon });
      marker.on('click', () => {
        setSelectedVendorId(vendor.id);
        setActiveSheetTab('overview');
        updateVendorInDB(vendor.id, { profileViews: (vendor.profileViews || 0) + 1 });
        map.flyTo([vendor.lat, vendor.lng], 15, { duration: 0.5 });
      });
      marker.addTo(markersLayer);
    });

    setTimeout(() => map.invalidateSize(), 120);
  }, [mapReady, activeTab, processedVendors, userLocation, selectedVendorId, isMobileFrame]);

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
      (v.offers || []).forEach((o) => {
        list.push({ ...o, vendor: v });
      });
    });
    return list;
  }, [vendors]);

  // Trigger Browser Geolocation
  const triggerDeviceLocationAccess = (onDone) => {
    if (!navigator.geolocation) {
      setUserLocation({ lat: 26.8982, lng: 75.8295 });
      showToast('Using Jaipur center location', 'info');
      if (onDone) onDone();
      return;
    }
    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(nextLoc);
        setHasRealGps(true);
        setIsLocatingUser(false);
        if (leafletMapRef.current) {
          leafletMapRef.current.flyTo([nextLoc.lat, nextLoc.lng], 14, { duration: 0.6 });
        }
        showToast(lang === 'HI' ? 'लाइव GPS लोकेशन मिल गई!' : 'Live GPS location active!', 'success');
        if (onDone) onDone();
      },
      () => {
        setUserLocation({ lat: 26.8982, lng: 75.8295 });
        setIsLocatingUser(false);
        showToast('Centered on Jaipur Raja Park', 'info');
        if (onDone) onDone();
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  // Customer OTP Trigger
  const triggerCustomerOtp = () => {
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim()) {
      showToast('Pehle apna naam likhein', 'error');
      return;
    }
    if (cleanPhone.length < 10) {
      showToast('Sahi 10-digit mobile number daalein', 'error');
      return;
    }
    const generated = String(Math.floor(1000 + Math.random() * 9000));
    setOtpSentCode(generated);
    setOtpInput(generated);
    showToast(`OTP sent to +91 ${cleanPhone}: ${generated}`, 'success');
  };

  const handleCustomerLogin = (e) => {
    e.preventDefault();
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim() || cleanPhone.length < 10) {
      showToast('Naam aur 10-digit mobile number zaroori hai', 'error');
      return;
    }
    if (!otpSentCode) {
      triggerCustomerOtp();
      return;
    }
    if (otpInput.trim() !== otpSentCode) {
      showToast('Galat 4-digit OTP!', 'error');
      return;
    }

    const newSession = {
      role: 'customer',
      contact: customerName.trim(),
      fullName: customerName.trim(),
      phone: cleanPhone,
      area: customerArea.trim() || 'Jaipur',
      loggedInAt: Date.now()
    };
    updateSession(newSession);
    setActiveTab('discover');
    setShowRoleModal(false);
    setOtpSentCode('');
    setOtpInput('');
    showToast(`Welcome ${newSession.fullName}!`, 'success');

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

    if (customerLocationConsent) {
      triggerDeviceLocationAccess(openPending);
    } else {
      openPending();
    }
  };

  const handleSendVendorLoginOtp = () => {
    const cleaned = vendorLoginPhone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      showToast('10-digit registered mobile number daalein', 'error');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setVendorLoginOtpSent(code);
    setVendorLoginOtpInput(code);
    showToast(`Vendor OTP sent to +91 ${cleaned}: ${code}`, 'success');
  };

  const handleVendorPhoneLogin = (e) => {
    e.preventDefault();
    const cleaned = vendorLoginPhone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      showToast('Sahi 10-digit mobile number daalein', 'error');
      return;
    }
    if (!vendorLoginOtpSent) {
      handleSendVendorLoginOtp();
      return;
    }
    if (vendorLoginOtpInput.trim() !== vendorLoginOtpSent) {
      showToast('Galat OTP!', 'error');
      return;
    }

    const found =
      vendors.find((v) => v.phone.replace(/\D/g, '').includes(cleaned)) || vendors[0];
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
    triggerDeviceLocationAccess();
    showToast(`Welcome back, ${found.ownerName}!`, 'success');
  };

  const handleSendRegisterOtp = () => {
    const cleanPhone = regForm.phone.replace(/\D/g, '');
    if (!regForm.name.trim() || !regForm.ownerName.trim() || !regForm.landmark.trim()) {
      showToast('Stall naam, owner naam aur landmark pehle bharein', 'error');
      return;
    }
    if (cleanPhone.length < 10) {
      showToast('Sahi 10-digit mobile number daalein', 'error');
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setRegOtpSent(code);
    setRegOtpInput(code);
    showToast(`Registration OTP sent to +91 ${cleanPhone}: ${code}`, 'success');
  };

  const handleRegisterStall = (e) => {
    e.preventDefault();
    const cleanPhone = regForm.phone.replace(/\D/g, '');
    if (!regForm.name.trim() || !regForm.ownerName.trim() || !regForm.landmark.trim() || cleanPhone.length < 10) {
      showToast('Saari zaroori details bharein', 'error');
      return;
    }
    if (!regOtpSent) {
      handleSendRegisterOtp();
      return;
    }
    if (regOtpInput.trim() !== regOtpSent) {
      showToast('Galat 4-digit OTP!', 'error');
      return;
    }

    const isFounder = foundingSlotsRemaining > 0;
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
      openingHours: regForm.openingHours || '4:00 PM – 10:30 PM',
      todaysSpecial: `Fresh ${regForm.category} ready now!`,
      hygieneTags: ['Pocket Friendly'],
      photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      rating: 5.0,
      followersCount: 1,
      crowdStatus: 'No Wait',
      planType: isFounder ? 'FOUNDER_10' : 'REGULAR_399',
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
    setRegForm({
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
    setRegOtpSent('');
    setRegOtpInput('');
    setShowRoleModal(false);
    setActiveTab('vendor_gps');
    if (regForm.locationAccess) {
      triggerDeviceLocationAccess();
    }
    showToast('Stall Registered & Live on Map!', 'success');
  };

  const handleLogout = () => {
    updateSession(null);
    setActiveTab('discover');
    setShowRoleModal(false);
    setShowProfileDropdown(false);
    showToast('Logged out', 'info');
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
    const topDish = vendor.menu?.[0] ? `${vendor.menu[0].name} (₹${vendor.menu[0].price})` : vendor.category;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${vendor.lat},${vendor.lng}`;
    const shareText = `🔥 *${vendor.name}* (${vendor.isOnline !== false ? 'OPEN NOW' : 'OFFLINE'}) at *${vendor.landmark}*!\nMust try: ${topDish}\nDirections: ${mapsUrl}\n— KHAOZI`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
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
    const existingReviews = selectedVendor.reviews || [];
    const updatedReviews = [newReview, ...existingReviews];
    const avgRating = Number(
      (
        (selectedVendor.rating * (existingReviews.length + 1) + Number(reviewRating)) /
        (existingReviews.length + 2)
      ).toFixed(1)
    );
    updateVendorInDB(selectedVendor.id, {
      reviews: updatedReviews,
      rating: avgRating
    });
    setReviewComment('');
    setReviewPhotoUrl('');
    showToast('Review added!', 'success');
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
    const suggestedStall = {
      id: `v_${Date.now()}`,
      name: suggestForm.name.trim(),
      ownerName: 'Community Spotted',
      phone: '9000000000',
      category: suggestForm.category,
      landmark: suggestForm.landmark.trim(),
      lat: (userLocation?.lat || 26.89) + (Math.random() - 0.5) * 0.02,
      lng: (userLocation?.lng || 75.81) + (Math.random() - 0.5) * 0.02,
      isVeg: suggestForm.isVeg,
      isOnline: true,
      openingHours: '5:00 PM – 10:00 PM',
      todaysSpecial: 'Spotted by KHAOZI Community!',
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
    persistVendors([suggestedStall, ...vendors]);
    setSuggestForm({ name: '', category: 'Golgappe / Pani Puri', landmark: '', isVeg: true });
    setShowSuggestModal(false);
    showToast('Stall added to Live Map!', 'success');
  };

  // Vendor Daily Store Online / Offline Toggle
  const handleToggleVendorOnline = (vendor) => {
    if (!vendor) return;
    const nextOnline = vendor.isOnline === false;
    updateVendorInDB(vendor.id, {
      isOnline: nextOnline,
      lastLocationUpdatedAt: nextOnline ? Date.now() : vendor.lastLocationUpdatedAt
    });
    showToast(
      nextOnline ? '🟢 Store is now ONLINE on Live Map!' : '🔴 Store marked OFFLINE',
      'success'
    );
  };

  const handleVendorImHereBroadcast = (vendor) => {
    if (!vendor) return;
    setIsBroadcastingGps(true);
    const nextLandmark = vendorLandmarkInput.trim() || vendor.landmark;

    const finishBroadcast = (lat, lng) => {
      updateVendorInDB(vendor.id, {
        lat,
        lng,
        landmark: nextLandmark,
        isOnline: true,
        lastLocationUpdatedAt: Date.now()
      });
      setVendorLandmarkInput('');
      setIsBroadcastingGps(false);
      showToast('Live GPS Pin Updated & Store ONLINE!', 'success');
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => finishBroadcast(pos.coords.latitude, pos.coords.longitude),
        () => finishBroadcast(vendor.lat, vendor.lng),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      finishBroadcast(vendor.lat, vendor.lng);
    }
  };

  const handleSaveVendorDetails = (e) => {
    e.preventDefault();
    if (!managingVendor) return;
    updateVendorInDB(managingVendor.id, {
      openingHours: vendorHoursInput.trim() || managingVendor.openingHours,
      todaysSpecial: vendorSpecialInput.trim() || managingVendor.todaysSpecial,
      photoUrl: vendorPhotoInput.trim() || managingVendor.photoUrl
    });
    setVendorHoursInput('');
    setVendorSpecialInput('');
    setVendorPhotoInput('');
    showToast('Stall profile updated!', 'success');
  };

  const handleVendorPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !managingVendor) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateVendorInDB(managingVendor.id, { photoUrl: reader.result });
        showToast('Stall photo updated!', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleHygieneTag = (tag) => {
    if (!managingVendor) return;
    const current = managingVendor.hygieneTags || [];
    const next = current.includes(tag) ? current.filter((tItem) => tItem !== tag) : [...current, tag];
    updateVendorInDB(managingVendor.id, { hygieneTags: next });
  };

  const handleUpdateCrowdStatus = (statusLevel) => {
    if (!managingVendor) return;
    updateVendorInDB(managingVendor.id, { crowdStatus: statusLevel });
    showToast(`Crowd status: ${statusLevel}`, 'success');
  };

  const handleAddMenuItem = (e) => {
    e.preventDefault();
    if (!managingVendor || !newMenuItemName.trim() || !newMenuItemPrice) return;
    const updatedMenu = [
      ...(managingVendor.menu || []),
      { name: newMenuItemName.trim(), price: Number(newMenuItemPrice) }
    ];
    updateVendorInDB(managingVendor.id, { menu: updatedMenu });
    setNewMenuItemName('');
    setNewMenuItemPrice('');
    showToast('Dish added!', 'success');
  };

  const handleRemoveMenuItem = (indexToRemove) => {
    if (!managingVendor) return;
    const updatedMenu = (managingVendor.menu || []).filter((_, idx) => idx !== indexToRemove);
    updateVendorInDB(managingVendor.id, { menu: updatedMenu });
  };

  const handlePublishOffer = (e) => {
    e.preventDefault();
    if (!managingVendor || !newOfferTitle.trim() || !newOfferDiscount.trim()) return;
    const newOfferObj = {
      id: `off_${Date.now()}`,
      title: newOfferTitle.trim(),
      discount: newOfferDiscount.trim().toUpperCase(),
      code: (newOfferCode.trim() || 'KHAOZI').toUpperCase(),
      description: newOfferDesc.trim() || 'Limited time live stall offer!'
    };
    updateVendorInDB(managingVendor.id, { offers: [newOfferObj, ...(managingVendor.offers || [])] });
    setNewOfferTitle('');
    setNewOfferDiscount('');
    setNewOfferCode('');
    setNewOfferDesc('');
    showToast('Offer published!', 'success');
  };

  const toggleFollowVendor = (vendorId, e) => {
    if (e) e.stopPropagation();
    const isFollowing = followedVendorIds.includes(vendorId);
    const updated = isFollowing
      ? followedVendorIds.filter((id) => id !== vendorId)
      : [...followedVendorIds, vendorId];
    setFollowedVendorIds(updated);
    safeStorage.set(FOLLOWS_KEY, updated);

    const targetVendor = vendors.find((v) => v.id === vendorId);
    if (targetVendor) {
      updateVendorInDB(vendorId, {
        followersCount: Math.max(0, (targetVendor.followersCount || 0) + (isFollowing ? -1 : 1))
      });
    }
    showToast(isFollowing ? 'Removed from Saved' : 'Saved!', 'info');
  };

  // Role-specific navigation items
  const navItems = useMemo(() => {
    if (currentRole === 'vendor') {
      return [
        { id: 'vendor_gps', icon: Radio, label: t('liveBroadcast') },
        { id: 'vendor_menu', icon: Utensils, label: t('menuOffers') },
        { id: 'vendor_qr', icon: QrCode, label: t('qrPoster') },
        { id: 'vendor_stats', icon: BarChart3, label: t('analyticsPlan') },
        { id: 'discover', icon: Eye, label: t('customerPreview') }
      ];
    }
    const customerTabs = [
      { id: 'discover', icon: Compass, label: t('discover') },
      { id: 'offers', icon: Tag, label: t('offers') },
      { id: 'saved', icon: Heart, label: `${t('saved')} (${followedVendorIds.length})` }
    ];
    if (session?.role === 'customer') {
      customerTabs.push({ id: 'customer_profile', icon: Users, label: t('profile') });
    }
    return customerTabs;
  }, [currentRole, lang, followedVendorIds.length, session]);

  return (
    <div
      className="min-h-screen bg-[#FAF6F0] text-[#1C1917] selection:bg-[#D95D24] selection:text-white"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 transition-all ${
            toastMessage.type === 'error'
              ? 'bg-[#DC2626] text-white'
              : 'bg-[#1C1917] text-[#FAF6F0] border border-[#D95D24]/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D95D24] shrink-0" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* VIEWPORT CONTAINER */}
      <div
        className={
          isMobileFrame
            ? 'max-w-[420px] mx-auto my-3 border-[10px] border-[#1C1917] rounded-[44px] shadow-2xl overflow-hidden bg-[#FAF6F0] h-[840px] flex flex-col justify-between relative'
            : 'h-screen flex flex-col overflow-hidden relative'
        }
      >
        {/* TOP HEADER BAR ONLY ON NON-MAP TABS (MAP TAB USES FLOATING GOOGLE MAPS SEARCH PILL) */}
        {activeTab !== 'discover' && (
          <header className="z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 px-3 sm:px-6 py-2.5 shrink-0">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
              <div
                className="flex items-center gap-2.5 cursor-pointer"
                onClick={() => setActiveTab(currentRole === 'vendor' ? 'vendor_gps' : 'discover')}
              >
                <div className="w-9 h-9 rounded-xl bg-[#D95D24] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
                  K
                </div>
                <div>
                  <h1
                    className="text-lg font-extrabold tracking-tight leading-none text-[#1C1917]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    KHAOZI
                  </h1>
                  <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mt-0.5">
                    {currentRole === 'vendor' ? 'Vendor Console' : 'Jaipur Live Map'}
                  </p>
                </div>
              </div>

              {!isMobileFrame && (
                <nav className="hidden md:flex items-center gap-1 bg-[#FAF6F0] p-1 rounded-2xl border border-stone-200">
                  {navItems.map((tab) => {
                    const IconComp = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          isActive
                            ? 'bg-[#1C1917] text-[#FAF6F0] shadow-xs'
                            : 'text-stone-600 hover:text-[#1C1917]'
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}

              <button
                onClick={() => setActiveTab('discover')}
                className="bg-[#1C1917] text-[#FAF6F0] px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5 text-[#D95D24]" />
                <span>Back to Map</span>
              </button>
            </div>
          </header>
        )}

        {/* ================================================================ */}
        {/* MAIN WORKSPACE: TRUE FULL-SCREEN GOOGLE MAPS EXPERIENCE          */}
        {/* ================================================================ */}
        {activeTab === 'discover' ? (
          <div className="relative flex-1 w-full h-full overflow-hidden bg-[#E5E3DF]">
            {/* 100% FULL-SCREEN GOOGLE MAPS CANVAS */}
            <div ref={mapContainerRef} className="absolute inset-0 z-0 w-full h-full" />

            {/* GOOGLE MAPS FLOATING SEARCH BAR + TOP-RIGHT PROFILE & DIETARY MODE */}
            <div className="absolute top-3 left-3 right-3 z-30 max-w-2xl mx-auto space-y-2 pointer-events-none">
              <div className="bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.18)] border border-stone-200/80 px-2.5 py-1.5 flex items-center gap-2 pointer-events-auto">
                {/* KHAOZI MAP PIN LOGO */}
                <div
                  onClick={() => setShowListDrawer(!showListDrawer)}
                  className="w-8 h-8 rounded-full bg-[#D95D24] text-white flex items-center justify-center font-extrabold text-sm shrink-0 cursor-pointer"
                  title="KHAOZI Live Street Map"
                >
                  K
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-[#1C1917] outline-none min-w-0"
                />

                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setOlaSuggestions([]);
                    }}
                    className="p-1 text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {/* TOP-RIGHT PROFILE AVATAR + DIETARY MODE BUTTON */}
                <div className="relative shrink-0">
                  <button
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center gap-1.5 bg-[#FAF6F0] hover:bg-stone-100 border border-stone-200 pl-2 pr-1 py-1 rounded-full text-xs font-bold text-[#1C1917]"
                    title="Profile & Veg/Non-Veg Mode"
                  >
                    <DietaryDot mode={dietFilter} size="sm" />
                    <div className="w-7 h-7 rounded-full bg-[#1C1917] text-[#FAF6F0] flex items-center justify-center text-[11px] font-extrabold">
                      {session ? session.contact.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                    </div>
                  </button>

                  {showProfileDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowProfileDropdown(false)}
                      />
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-stone-200 shadow-2xl p-3 z-50 space-y-3 text-xs">
                        <div className="pb-2.5 border-b border-stone-100 flex items-center justify-between">
                          <div>
                            <p className="font-extrabold text-[#1C1917]">
                              {session ? session.contact : 'Guest Foodie'}
                            </p>
                            <p className="text-[11px] text-stone-500">
                              {currentRole === 'vendor'
                                ? 'Vendor Console Active'
                                : session
                                ? `+91 ${session.phone}`
                                : 'Tap below to Login / Register'}
                            </p>
                          </div>
                          <button
                            onClick={() => setLang(lang === 'EN' ? 'HI' : 'EN')}
                            className="px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-stone-200 text-[11px] font-bold text-[#1C1917]"
                          >
                            {lang === 'EN' ? 'हिंदी' : 'EN'}
                          </button>
                        </div>

                        {/* VEG ONLY / NON-VEG ONLY / EVERYTHING (HALF GREEN + HALF RED) */}
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-extrabold text-stone-400 uppercase tracking-wider">
                            Food Filter Mode
                          </p>
                          {[
                            { id: 'veg', label: 'Veg Only', desc: 'Pure Vegetarian stalls' },
                            { id: 'nonveg', label: 'Non-Veg Only', desc: 'Chicken, Egg & Non-Veg' },
                            { id: 'everything', label: 'Everything', desc: 'Both Veg & Non-Veg' }
                          ].map((opt) => {
                            const active = dietFilter === opt.id;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => {
                                  setDietFilter(opt.id);
                                  setShowProfileDropdown(false);
                                  showToast(`Filter: ${opt.label}`, 'info');
                                }}
                                className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between transition-all ${
                                  active
                                    ? 'bg-[#1C1917] text-[#FAF6F0] border-[#1C1917]'
                                    : 'bg-[#FAF6F0] text-[#1C1917] border-stone-200 hover:border-stone-300'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <DietaryDot mode={opt.id} size="md" />
                                  <div>
                                    <p className="font-bold leading-tight">{opt.label}</p>
                                    <p
                                      className={`text-[10px] ${
                                        active ? 'text-stone-300' : 'text-stone-500'
                                      }`}
                                    >
                                      {opt.desc}
                                    </p>
                                  </div>
                                </div>
                                {active && <span className="text-[11px] font-extrabold text-[#D95D24]">✓</span>}
                              </button>
                            );
                          })}
                        </div>

                        {/* QUICK NAVIGATION & ROLE SWITCH */}
                        <div className="pt-2 border-t border-stone-100 space-y-1.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              onClick={() => {
                                setShowProfileDropdown(false);
                                setActiveTab('offers');
                              }}
                              className="py-2 px-2.5 rounded-xl bg-[#FAF6F0] border border-stone-200 font-bold text-[#1C1917]"
                            >
                              🏷️ Offers
                            </button>
                            <button
                              onClick={() => {
                                setShowProfileDropdown(false);
                                setActiveTab('saved');
                              }}
                              className="py-2 px-2.5 rounded-xl bg-[#FAF6F0] border border-stone-200 font-bold text-[#1C1917]"
                            >
                              ❤️ Saved ({followedVendorIds.length})
                            </button>
                          </div>

                          {currentRole === 'vendor' ? (
                            <button
                              onClick={() => {
                                setShowProfileDropdown(false);
                                setActiveTab('vendor_gps');
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-[#D95D24] text-white font-bold text-center"
                            >
                              🛒 Open Vendor Console
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setShowProfileDropdown(false);
                                setRoleModalView('choose');
                                setShowRoleModal(true);
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-[#1C1917] text-[#FAF6F0] font-bold text-center"
                            >
                              {session ? 'Switch Role / Account' : 'Login / Register Stall'}
                            </button>
                          )}

                          {session && (
                            <button
                              onClick={handleLogout}
                              className="w-full py-1.5 text-center text-[#DC2626] font-bold hover:underline"
                            >
                              Logout
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* OLA MAPS LIVE PLACE AUTOCOMPLETE DROPDOWN */}
              {olaSuggestions.length > 0 && (
                <div className="bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden pointer-events-auto">
                  {olaSuggestions.map((place, idx) => (
                    <button
                      key={place.place_id || idx}
                      onClick={() => {
                        const lat = place.geometry?.location?.lat;
                        const lng = place.geometry?.location?.lng;
                        if (lat && lng && leafletMapRef.current) {
                          leafletMapRef.current.flyTo([lat, lng], 15, { duration: 0.6 });
                        }
                        setSearchQuery(place.structured_formatting?.main_text || place.description || '');
                        setOlaSuggestions([]);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#FAF6F0] border-b last:border-b-0 border-stone-100 flex items-center gap-2.5 text-xs"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#D95D24] shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#1C1917] truncate">
                          {place.structured_formatting?.main_text || place.description}
                        </p>
                        {place.structured_formatting?.secondary_text && (
                          <p className="text-[10px] text-stone-500 truncate">
                            {place.structured_formatting.secondary_text}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* GOOGLE MAPS FLOATING CATEGORY PILLS */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto pb-1">
                <button
                  onClick={() => setOpenOnlyFilter(!openOnlyFilter)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-sm border transition-all ${
                    openOnlyFilter
                      ? 'bg-[#16A34A] text-white border-[#16A34A]'
                      : 'bg-white text-[#1C1917] border-stone-200'
                  }`}
                >
                  Open Now
                </button>
                {FOOD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-sm border transition-all flex items-center gap-1 ${
                      selectedCategory === cat.name
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-[#1C1917] border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* GOOGLE MAPS RIGHT-SIDE FLOATING CONTROLS (ZOOM IN/OUT, GPS, ADD STALL) */}
            <div className="absolute right-3 bottom-28 z-20 flex flex-col gap-2">
              <div className="bg-white rounded-full shadow-lg border border-stone-200 overflow-hidden flex flex-col">
                <button
                  onClick={() => leafletMapRef.current?.zoomIn()}
                  className="w-10 h-10 flex items-center justify-center text-lg font-bold text-[#1C1917] hover:bg-stone-100 border-b border-stone-100"
                  title="Zoom In"
                >
                  +
                </button>
                <button
                  onClick={() => leafletMapRef.current?.zoomOut()}
                  className="w-10 h-10 flex items-center justify-center text-lg font-bold text-[#1C1917] hover:bg-stone-100"
                  title="Zoom Out"
                >
                  −
                </button>
              </div>

              <button
                onClick={() => triggerDeviceLocationAccess()}
                disabled={isLocatingUser}
                title="My Live GPS Location"
                className="w-10 h-10 rounded-full bg-white text-[#1A73E8] border border-stone-200 shadow-lg flex items-center justify-center hover:bg-stone-50"
              >
                <Crosshair className={`w-5 h-5 ${isLocatingUser ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={() => setShowSuggestModal(true)}
                title="Add Missing Cart on Map"
                className="w-10 h-10 rounded-full bg-white text-[#D95D24] border border-stone-200 shadow-lg flex items-center justify-center hover:bg-stone-50"
              >
                <MessageSquarePlus className="w-5 h-5" />
              </button>
            </div>

            {/* GOOGLE MAPS BOTTOM SHEET ("EXPLORE NEARBY STALLS") */}
            <div className="absolute bottom-14 md:bottom-0 left-0 right-0 z-20 max-w-3xl mx-auto pointer-events-none">
              <div className="bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.14)] border-t border-stone-200 pointer-events-auto">
                {/* DRAG HANDLE & HEADER */}
                <div
                  onClick={() => setShowListDrawer(!showListDrawer)}
                  className="pt-2.5 pb-2 px-4 cursor-pointer flex flex-col items-center"
                >
                  <div className="w-10 h-1 rounded-full bg-stone-300 mb-2" />
                  <div className="w-full flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1C1917]">
                      Explore {processedVendors.length} Live Stalls Nearby
                    </span>
                    <span className="text-[11px] font-bold text-[#1A73E8]">
                      {showListDrawer ? 'Show Map' : 'Expand List'}
                    </span>
                  </div>
                </div>

                {/* HORIZONTAL COMPACT CARDS OR EXPANDED GOOGLE MAPS LIST */}
                {!showListDrawer ? (
                  <div className="px-3 pb-3 flex gap-2.5 overflow-x-auto no-scrollbar">
                    {processedVendors.map((v) => {
                      const isOnline = v.isOnline !== false;
                      return (
                        <div
                          key={v.id}
                          onClick={() => {
                            setSelectedVendorId(v.id);
                            setActiveSheetTab('overview');
                            updateVendorInDB(v.id, { profileViews: (v.profileViews || 0) + 1 });
                            if (leafletMapRef.current) {
                              leafletMapRef.current.flyTo([v.lat, v.lng], 15, { duration: 0.5 });
                            }
                          }}
                          className="min-w-[250px] max-w-[250px] bg-[#FAF6F0] hover:bg-stone-100 rounded-2xl border border-stone-200 p-2.5 cursor-pointer flex items-center gap-2.5 shrink-0 transition-all"
                        >
                          <img
                            src={v.photoUrl}
                            alt={v.name}
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <DietaryDot mode={v.isVeg ? 'veg' : 'nonveg'} size="sm" />
                              <h4 className="font-extrabold text-xs text-[#1C1917] truncate">
                                {v.name}
                              </h4>
                            </div>
                            <p className="text-[11px] text-stone-500 truncate mt-0.5">{v.landmark}</p>
                            <div className="flex items-center gap-2 mt-1 text-[10px] font-bold">
                              <span className="text-[#D95D24]">{v.rating} ★</span>
                              <span className={isOnline ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                                {isOnline ? 'Open' : 'Closed'}
                              </span>
                              {v.distanceKm !== null && (
                                <span className="text-stone-500">{v.distanceKm.toFixed(1)} km</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 pb-4 max-h-[50vh] overflow-y-auto space-y-2.5">
                    {processedVendors.map((v) => {
                      const isOnline = v.isOnline !== false;
                      return (
                        <div
                          key={v.id}
                          onClick={() => {
                            setSelectedVendorId(v.id);
                            setActiveSheetTab('overview');
                          }}
                          className="p-3 rounded-2xl border border-stone-200 hover:border-[#D95D24] flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={v.photoUrl}
                              alt={v.name}
                              className="w-14 h-14 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <DietaryDot mode={v.isVeg ? 'veg' : 'nonveg'} size="sm" />
                                <h4 className="font-extrabold text-xs text-[#1C1917] truncate">{v.name}</h4>
                              </div>
                              <p className="text-[11px] text-stone-500 truncate">{v.landmark}</p>
                              <div className="flex items-center gap-2 mt-1 text-[10px] font-bold">
                                <span className="text-[#D95D24]">{v.rating} ★</span>
                                <span className={isOnline ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                                  {isOnline ? 'Open Now' : 'Store Offline'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGetDirections(v);
                            }}
                            className="bg-[#1A73E8] text-white px-3 py-2 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>Directions</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* NON-MAP TABS (OFFERS, SAVED, VENDOR CONSOLE, CUSTOMER PROFILE) */
          <main className="flex-1 overflow-y-auto px-3 sm:px-6 py-5 pb-24">
            <div className="max-w-5xl mx-auto space-y-5">
              {/* SAVED STALLS TAB */}
              {activeTab === 'saved' && (
                <div className="space-y-4">
                  <div className="bg-white p-5 rounded-3xl border border-stone-200">
                    <h2
                      className="text-xl font-extrabold text-[#1C1917]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Saved Street Stalls
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Tap any saved cart to view live status & directions.
                    </p>
                  </div>

                  {processedVendors.length === 0 ? (
                    <div className="bg-white p-8 rounded-3xl border border-stone-200 text-center text-xs space-y-2">
                      <p className="font-bold text-stone-700">No saved stalls yet.</p>
                      <button
                        onClick={() => setActiveTab('discover')}
                        className="bg-[#1C1917] text-[#FAF6F0] px-4 py-2 rounded-xl font-bold"
                      >
                        Explore Live Map
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {processedVendors.map((v) => (
                        <div
                          key={v.id}
                          onClick={() => setSelectedVendorId(v.id)}
                          className="bg-white p-4 rounded-3xl border border-stone-200 hover:border-[#D95D24] cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={v.photoUrl} alt={v.name} className="w-16 h-16 rounded-2xl object-cover" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <DietaryDot mode={v.isVeg ? 'veg' : 'nonveg'} size="sm" />
                                <h3 className="font-extrabold text-sm text-[#1C1917] truncate">{v.name}</h3>
                              </div>
                              <p className="text-xs text-stone-500 truncate">{v.landmark}</p>
                              <span
                                className={`inline-block mt-1 text-[10px] font-bold ${
                                  v.isOnline !== false ? 'text-[#16A34A]' : 'text-[#DC2626]'
                                }`}
                              >
                                {v.isOnline !== false ? '● Store ONLINE' : '● Store OFFLINE'}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => toggleFollowVendor(v.id, e)}
                            className="p-2 rounded-full bg-red-50 text-[#DC2626]"
                          >
                            <Heart className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* LIVE OFFERS TAB */}
              {activeTab === 'offers' && (
                <div className="space-y-4">
                  <div className="bg-[#1C1917] text-[#FAF6F0] p-5 rounded-3xl">
                    <h2
                      className="text-xl font-extrabold"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Today’s Live Street-Food Deals
                    </h2>
                    <p className="text-xs text-stone-300 mt-0.5">
                      Show these promo codes at the cart counter!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allOffers.map((offer) => (
                      <div
                        key={offer.id}
                        className="bg-white p-5 rounded-3xl border border-stone-200 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="bg-[#D95D24] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                              {offer.discount}
                            </span>
                            <span className="font-mono text-xs font-bold bg-[#FAF6F0] px-2.5 py-1 rounded-lg border border-stone-200">
                              CODE: {offer.code}
                            </span>
                          </div>
                          <h3 className="font-extrabold text-base text-[#1C1917] mt-2">{offer.title}</h3>
                          <p className="text-xs text-stone-600 mt-1">{offer.description}</p>
                          <p className="text-xs font-bold text-[#D95D24] mt-2">
                            📍 {offer.vendor.name}
                          </p>
                        </div>
                        <button
                          onClick={() => handleGetDirections(offer.vendor)}
                          className="w-full bg-[#1C1917] text-[#FAF6F0] font-bold py-2.5 rounded-xl text-xs"
                        >
                          Navigate to Cart →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* VENDOR TAB 1: DAILY ONLINE/OFFLINE SWITCH & LIVE GPS */}
              {currentRole === 'vendor' && activeTab === 'vendor_gps' && managingVendor && (
                <div className="space-y-5">
                  {/* BIG DAILY STORE ONLINE / OFFLINE SWITCH */}
                  <div
                    className={`p-5 rounded-3xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      managingVendor.isOnline !== false
                        ? 'bg-white border-[#16A34A]'
                        : 'bg-stone-100 border-[#DC2626]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-full ${
                            managingVendor.isOnline !== false ? 'bg-[#16A34A] animate-pulse' : 'bg-[#DC2626]'
                          }`}
                        />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-stone-600">
                          {managingVendor.isOnline !== false
                            ? 'STORE ONLINE • VISIBLE ON LIVE MAP'
                            : 'STORE OFFLINE • CLOSED FOR CUSTOMERS'}
                        </span>
                      </div>
                      <h2
                        className="text-xl font-extrabold text-[#1C1917]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {managingVendor.name}
                      </h2>
                      <p className="text-xs text-stone-500">
                        Roz dukaan kholte waqt Online karein aur band karte waqt Offline dabaye.
                      </p>
                    </div>

                    <button
                      onClick={() => handleToggleVendorOnline(managingVendor)}
                      className={`px-5 py-3.5 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all shrink-0 ${
                        managingVendor.isOnline !== false
                          ? 'bg-[#DC2626] hover:bg-red-700 text-white'
                          : 'bg-[#16A34A] hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                      <span>
                        {managingVendor.isOnline !== false
                          ? 'Close Store (Go OFFLINE)'
                          : 'Open Store (Go ONLINE)'}
                      </span>
                    </button>
                  </div>

                  {/* LIVE GPS PIN BROADCAST */}
                  <div className="bg-[#1C1917] text-[#FAF6F0] p-6 rounded-3xl space-y-4 shadow-xl">
                    <div>
                      <span className="text-[10px] font-extrabold bg-[#D95D24] text-white px-3 py-1 rounded-full uppercase">
                        LIVE GPS PIN BROADCAST
                      </span>
                      <h3
                        className="text-xl font-extrabold mt-2"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        Broadcast Your Exact Cart Location
                      </h3>
                      <p className="text-xs text-stone-300 mt-1">
                        Current Pin: <strong>{managingVendor.landmark}</strong> (
                        {formatFreshness(managingVendor.lastLocationUpdatedAt, nowMs).text})
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Update chowk / gate landmark note"
                        value={vendorLandmarkInput}
                        onChange={(e) => setVendorLandmarkInput(e.target.value)}
                        className="flex-1 px-4 py-3 rounded-2xl bg-white text-[#1C1917] text-xs font-semibold outline-none"
                      />
                      <button
                        onClick={() => handleVendorImHereBroadcast(managingVendor)}
                        disabled={isBroadcastingGps}
                        className="bg-[#D95D24] hover:bg-[#c24f1b] text-white font-extrabold px-6 py-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow"
                      >
                        <Radio className={`w-4 h-4 ${isBroadcastingGps ? 'animate-spin' : ''}`} />
                        <span>I’M HERE NOW</span>
                      </button>
                    </div>
                  </div>

                  {/* LIVE RUSH METER */}
                  <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-sm text-[#1C1917]">Live Crowd / Rush Meter</h3>
                      <span className="text-xs font-bold text-[#D95D24]">
                        {managingVendor.crowdStatus || 'No Wait'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {['No Wait', 'Thodi Bheed', 'Full Rush'].map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => handleUpdateCrowdStatus(lvl)}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            (managingVendor.crowdStatus || 'No Wait') === lvl
                              ? 'bg-[#1C1917] text-[#FAF6F0] border-[#1C1917]'
                              : 'bg-[#FAF6F0] text-stone-700 border-stone-200'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* VENDOR TAB 2: MENU, SPECIALS, TIMING & HYGIENE TAGS */}
              {currentRole === 'vendor' && activeTab === 'vendor_menu' && managingVendor && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-4">
                    <h3 className="font-extrabold text-base text-[#1C1917]">
                      Stall Photo, Timings & Hygiene Badges
                    </h3>

                    <div className="flex items-center gap-3">
                      <img
                        src={managingVendor.photoUrl}
                        alt={managingVendor.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-stone-200"
                      />
                      <label className="cursor-pointer bg-[#FAF6F0] hover:bg-stone-100 border border-stone-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-[#D95D24]" />
                        <span>Upload Cart Photo</span>
                        <input type="file" accept="image/*" onChange={handleVendorPhotoUpload} className="hidden" />
                      </label>
                    </div>

                    <form onSubmit={handleSaveVendorDetails} className="space-y-2.5 text-xs">
                      <input
                        type="text"
                        placeholder={`Opening Hours (${managingVendor.openingHours || '4 PM - 10 PM'})`}
                        value={vendorHoursInput}
                        onChange={(e) => setVendorHoursInput(e.target.value)}
                        className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                      />
                      <input
                        type="text"
                        placeholder={`Today's Special (${managingVendor.todaysSpecial || 'Special Dish'})`}
                        value={vendorSpecialInput}
                        onChange={(e) => setVendorSpecialInput(e.target.value)}
                        className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full bg-[#1C1917] text-[#FAF6F0] font-bold py-2.5 rounded-xl"
                      >
                        Save Timings & Today's Special
                      </button>
                    </form>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-stone-500">Tap to toggle Hygiene & Taste Badges:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {HYGIENE_TAGS.map((tag) => {
                          const active = (managingVendor.hygieneTags || []).includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleHygieneTag(tag)}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                                active
                                  ? 'bg-[#D95D24] text-white border-[#D95D24]'
                                  : 'bg-[#FAF6F0] text-stone-700 border-stone-200'
                              }`}
                            >
                              {active ? '✓ ' : '+ '}
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* MENU & OFFERS */}
                  <div className="space-y-5">
                    <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-3">
                      <h3 className="font-extrabold text-base text-[#1C1917]">Live Menu & Prices</h3>
                      <form onSubmit={handleAddMenuItem} className="flex gap-2 text-xs">
                        <input
                          type="text"
                          required
                          placeholder="Dish name"
                          value={newMenuItemName}
                          onChange={(e) => setNewMenuItemName(e.target.value)}
                          className="flex-1 p-2.5 border border-stone-300 rounded-xl outline-none"
                        />
                        <input
                          type="number"
                          required
                          placeholder="₹ Price"
                          value={newMenuItemPrice}
                          onChange={(e) => setNewMenuItemPrice(e.target.value)}
                          className="w-24 p-2.5 border border-stone-300 rounded-xl outline-none"
                        />
                        <button
                          type="submit"
                          className="bg-[#1C1917] text-[#FAF6F0] font-bold px-3.5 rounded-xl"
                        >
                          + Add
                        </button>
                      </form>

                      <div className="space-y-1.5 text-xs">
                        {(managingVendor.menu || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF6F0] border border-stone-200 font-bold"
                          >
                            <span>
                              {item.name} — <strong className="text-[#D95D24]">₹{item.price}</strong>
                            </span>
                            <button
                              onClick={() => handleRemoveMenuItem(idx)}
                              className="text-[#DC2626] p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-3xl border border-stone-200 space-y-3">
                      <h3 className="font-extrabold text-base text-[#1C1917]">Publish Live Deal</h3>
                      <form onSubmit={handlePublishOffer} className="space-y-2 text-xs">
                        <input
                          type="text"
                          required
                          placeholder="Offer Headline (e.g. 2 Golgappe Free)"
                          value={newOfferTitle}
                          onChange={(e) => setNewOfferTitle(e.target.value)}
                          className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Badge (₹20 OFF)"
                            value={newOfferDiscount}
                            onChange={(e) => setNewOfferDiscount(e.target.value)}
                            className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Code (FREE2)"
                            value={newOfferCode}
                            onChange={(e) => setNewOfferCode(e.target.value)}
                            className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-[#D95D24] text-white font-bold py-2.5 rounded-xl"
                        >
                          Publish Offer
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {/* VENDOR TAB 3: PRINTABLE QR POSTER */}
              {currentRole === 'vendor' && activeTab === 'vendor_qr' && managingVendor && (
                <div className="max-w-md mx-auto bg-white p-6 rounded-3xl border-2 border-[#1C1917] text-center space-y-4 shadow-xl">
                  <span className="bg-[#D95D24] text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase">
                    PRINT & PASTE ON YOUR CART
                  </span>
                  <h3
                    className="text-2xl font-extrabold text-[#1C1917]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {managingVendor.name}
                  </h3>
                  <p className="text-xs text-stone-600">
                    Scan to check our Live Location, Menu & Today’s Special on <strong>KHAOZI</strong>!
                  </p>
                  <div className="p-4 bg-[#FAF6F0] rounded-2xl border border-stone-200 inline-block">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                        `https://khaozi.app/stall/${managingVendor.id}`
                      )}`}
                      alt="Stall QR Code"
                      className="w-44 h-44 mx-auto"
                    />
                  </div>
                  <p className="text-[11px] font-bold text-stone-500">
                    📍 {managingVendor.landmark}
                  </p>
                  <button
                    onClick={() => window.print()}
                    className="w-full bg-[#1C1917] text-[#FAF6F0] font-bold py-3 rounded-2xl text-xs"
                  >
                    Print / Save QR Poster
                  </button>
                </div>
              )}

              {/* VENDOR TAB 4: ANALYTICS & PLAN */}
              {currentRole === 'vendor' && activeTab === 'vendor_stats' && managingVendor && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-4 rounded-3xl border border-stone-200 text-center">
                      <p className="text-2xl font-extrabold text-[#1C1917]">{managingVendor.profileViews || 0}</p>
                      <p className="text-[11px] font-bold text-stone-500 mt-1">Profile Views</p>
                    </div>
                    <div className="bg-white p-4 rounded-3xl border border-stone-200 text-center">
                      <p className="text-2xl font-extrabold text-[#D95D24]">
                        {managingVendor.directionRequests || 0}
                      </p>
                      <p className="text-[11px] font-bold text-stone-500 mt-1">Directions</p>
                    </div>
                    <div className="bg-white p-4 rounded-3xl border border-stone-200 text-center">
                      <p className="text-2xl font-extrabold text-[#16A34A]">
                        {managingVendor.followersCount || 0}
                      </p>
                      <p className="text-[11px] font-bold text-stone-500 mt-1">Followers</p>
                    </div>
                  </div>
                  <div className="bg-[#1C1917] text-[#FAF6F0] p-6 rounded-3xl">
                    <h3
                      className="text-lg font-extrabold"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {managingVendor.planType === 'FOUNDER_10'
                        ? 'Founding Stall Plan — 3 Months FREE (₹0)'
                        : 'Standard Plan — ₹399 / Month'}
                    </h3>
                    <p className="text-xs text-stone-300 mt-1">
                      Unlimited daily Online/Offline status updates, live GPS broadcasts, and QR poster.
                    </p>
                  </div>
                </div>
              )}

              {/* CUSTOMER PROFILE TAB */}
              {currentRole === 'customer' && activeTab === 'customer_profile' && session && (
                <div className="max-w-lg mx-auto bg-white p-6 rounded-3xl border border-stone-200 space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2
                        className="text-xl font-extrabold text-[#1C1917]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {session.fullName || session.contact}
                      </h2>
                      <p className="text-stone-500 mt-0.5">
                        +91 {session.phone} • {session.area || 'Jaipur'}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="bg-[#DC2626] text-white font-bold px-3.5 py-2 rounded-xl"
                    >
                      Logout
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-stone-200 flex items-center justify-between">
                    <span className="font-bold">Live GPS Access</span>
                    <button
                      onClick={() => triggerDeviceLocationAccess()}
                      className="bg-[#1C1917] text-[#FAF6F0] font-bold px-3 py-1.5 rounded-xl"
                    >
                      Refresh GPS
                    </button>
                  </div>
                </div>
              )}
            </div>
          </main>
        )}
      </div>

      {/* GOOGLE MAPS STYLE PLACE PROFILE SHEET (OVERVIEW / MENU / REVIEWS) */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-stone-200 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* GOOGLE MAPS PHOTO HEADER */}
            <div className="relative h-44 bg-stone-200 shrink-0">
              <img
                src={selectedVendor.photoUrl}
                alt={selectedVendor.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              <button
                onClick={() => setSelectedVendorId(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#1C1917] flex items-center justify-center shadow"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow ${
                    selectedVendor.isOnline !== false
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#DC2626] text-white'
                  }`}
                >
                  {selectedVendor.isOnline !== false ? '● OPEN NOW' : '● STORE OFFLINE'}
                </span>
                <span className="bg-white/95 text-[#1C1917] px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1.5 shadow">
                  <DietaryDot mode={selectedVendor.isVeg ? 'veg' : 'nonveg'} size="sm" />
                  <span>{selectedVendor.isVeg ? 'Pure Veg' : 'Non-Veg'}</span>
                </span>
              </div>

              <div className="absolute bottom-3 left-4 right-4 text-white">
                <h3
                  className="text-xl font-extrabold leading-tight"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {selectedVendor.name}
                </h3>
                <div className="flex items-center gap-2 text-xs text-stone-200 mt-0.5">
                  <span className="font-bold text-amber-300">{selectedVendor.rating} ★</span>
                  <span>•</span>
                  <span>{selectedVendor.category}</span>
                </div>
              </div>
            </div>

            {/* GOOGLE MAPS ACTION PILLS ROW (DIRECTIONS, SAVE, SHARE, REPORT) */}
            <div className="px-4 py-3 border-b border-stone-200 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
              <button
                onClick={() => handleGetDirections(selectedVendor)}
                className="bg-[#1A73E8] hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-full text-xs flex items-center gap-1.5 shrink-0 shadow-xs"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{t('raastaDekho')}</span>
              </button>

              <button
                onClick={(e) => toggleFollowVendor(selectedVendor.id, e)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 shrink-0 ${
                  followedVendorIds.includes(selectedVendor.id)
                    ? 'bg-red-50 border-red-200 text-[#DC2626]'
                    : 'bg-white border-stone-300 text-[#1C1917]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    followedVendorIds.includes(selectedVendor.id) ? 'fill-current' : ''
                  }`}
                />
                <span>{followedVendorIds.includes(selectedVendor.id) ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={(e) => handleShareStall(selectedVendor, e)}
                className="px-3.5 py-2 rounded-full text-xs font-bold border border-stone-300 bg-white text-[#1C1917] flex items-center gap-1.5 shrink-0"
              >
                <Share2 className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Share</span>
              </button>

              <button
                onClick={() => setReportModalVendor(selectedVendor)}
                className="px-3 py-2 rounded-full text-xs font-bold border border-stone-300 bg-white text-[#DC2626] flex items-center gap-1 shrink-0"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Report</span>
              </button>
            </div>

            {/* GOOGLE MAPS SUB-TABS: OVERVIEW | MENU | REVIEWS */}
            <div className="flex border-b border-stone-200 px-4 shrink-0 text-xs font-extrabold">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'menu', label: `Menu (${(selectedVendor.menu || []).length})` },
                { id: 'reviews', label: `Reviews (${(selectedVendor.reviews || []).length})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSheetTab(tab.id)}
                  className={`flex-1 py-2.5 border-b-2 transition-all ${
                    activeSheetTab === tab.id
                      ? 'border-[#1A73E8] text-[#1A73E8]'
                      : 'border-transparent text-stone-500 hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT BODY */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-xs flex-1">
              {activeSheetTab === 'overview' && (
                <>
                  <div className="flex items-start gap-2.5 text-stone-700">
                    <MapPin className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#1C1917]">{selectedVendor.landmark}</p>
                      <p className="text-[11px] text-stone-500">
                        {formatFreshness(selectedVendor.lastLocationUpdatedAt, nowMs).text}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-stone-700">
                    <Clock className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span className="font-bold">{selectedVendor.openingHours || '4:00 PM – 10:30 PM'}</span>
                    <span className="text-stone-400">•</span>
                    <span className="font-bold text-[#D95D24]">{selectedVendor.crowdStatus || 'No Wait'}</span>
                  </div>

                  {selectedVendor.todaysSpecial && (
                    <div className="p-3 rounded-2xl bg-[#FAF6F0] border border-[#D95D24]/30">
                      <p className="text-[10px] font-extrabold text-[#D95D24] uppercase">Today’s Special</p>
                      <p className="font-bold text-[#1C1917] mt-0.5">{selectedVendor.todaysSpecial}</p>
                    </div>
                  )}

                  {(selectedVendor.hygieneTags || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedVendor.hygieneTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[10px] font-bold"
                        >
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeSheetTab === 'menu' && (
                <div className="space-y-2">
                  {(selectedVendor.menu || []).map((m, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between p-3 rounded-xl bg-[#FAF6F0] border border-stone-200 font-bold"
                    >
                      <span>{m.name}</span>
                      <span className="text-[#D95D24]">₹{m.price}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSheetTab === 'reviews' && (
                <div className="space-y-3">
                  <form onSubmit={handleAddCustomerReview} className="space-y-2 bg-[#FAF6F0] p-3 rounded-2xl border border-stone-200">
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="bg-white border border-stone-300 rounded-lg px-2 py-1 font-bold"
                      >
                        <option value={5}>★★★★★ (5.0)</option>
                        <option value={4}>★★★★☆ (4.0)</option>
                        <option value={3}>★★★☆☆ (3.0)</option>
                      </select>
                      <label className="cursor-pointer bg-white border border-stone-300 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-[#D95D24]" />
                        <span>{reviewPhotoUrl ? 'Photo Added ✓' : 'Add Plate Photo'}</span>
                        <input type="file" accept="image/*" onChange={handleReviewPhotoUpload} className="hidden" />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write 1-line taste review..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="flex-1 bg-white border border-stone-300 rounded-xl px-3 py-2 outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-[#1C1917] text-[#FAF6F0] font-bold px-3.5 rounded-xl"
                      >
                        Post
                      </button>
                    </div>
                  </form>

                  {(selectedVendor.reviews || []).length === 0 ? (
                    <p className="text-center text-stone-500 py-3">No reviews yet. Be the first!</p>
                  ) : (
                    (selectedVendor.reviews || []).map((rev) => (
                      <div key={rev.id} className="p-3 rounded-2xl border border-stone-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1C1917]">{rev.userName}</span>
                          <span className="text-[#D95D24] font-bold">{rev.rating} ★</span>
                        </div>
                        <p className="text-stone-600">{rev.comment}</p>
                        {rev.photoUrl && (
                          <img src={rev.photoUrl} alt="Plate proof" className="w-24 h-24 rounded-xl object-cover" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUGGEST A STALL MODAL */}
      {showSuggestModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl border border-stone-200 p-5 space-y-3 shadow-2xl text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1C1917]">Spotted a Street Cart? Add to Map</h3>
              <button onClick={() => setShowSuggestModal(false)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSuggestNewStall} className="space-y-2.5">
              <input
                type="text"
                required
                placeholder="Cart / Stall Name"
                value={suggestForm.name}
                onChange={(e) => setSuggestForm({ ...suggestForm, name: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
              />
              <select
                value={suggestForm.category}
                onChange={(e) => setSuggestForm({ ...suggestForm, category: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded-xl bg-white outline-none"
              >
                {FOOD_CATEGORIES.filter((c) => c.name !== 'All').map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Landmark / Chowk"
                value={suggestForm.landmark}
                onChange={(e) => setSuggestForm({ ...suggestForm, landmark: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: true })}
                  className={`flex-1 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                    suggestForm.isVeg ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF6F0]'
                  }`}
                >
                  <DietaryDot mode="veg" size="sm" />
                  <span>Pure Veg</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSuggestForm({ ...suggestForm, isVeg: false })}
                  className={`flex-1 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                    !suggestForm.isVeg ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF6F0]'
                  }`}
                >
                  <DietaryDot mode="nonveg" size="sm" />
                  <span>Non-Veg</span>
                </button>
              </div>
              <button
                type="submit"
                className="w-full bg-[#D95D24] text-white font-bold py-2.5 rounded-xl"
              >
                Pin Cart on Live Map
              </button>
            </form>
          </div>
        </div>
      )}

      {/* UNIFIED ROLE & AUTH MODAL */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl border border-stone-200 p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3
                className="text-lg font-extrabold text-[#1C1917]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {roleModalView === 'choose'
                  ? 'Select KHAOZI Account'
                  : roleModalView === 'customer_login'
                  ? 'Foodie Login & OTP'
                  : roleModalView === 'vendor_login'
                  ? 'Vendor Stall Login'
                  : 'Register New Street Stall'}
              </h3>
              <button onClick={() => setShowRoleModal(false)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {roleModalView === 'choose' && (
              <div className="space-y-2.5">
                <button
                  onClick={() => setRoleModalView('customer_login')}
                  className="w-full p-4 rounded-2xl border border-stone-200 bg-[#FAF6F0] hover:border-[#D95D24] text-left transition-all"
                >
                  <p className="font-extrabold text-sm text-[#1C1917]">🍔 Customer Mode (Foodie)</p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Verify OTP, enable GPS & save favorite live street carts.
                  </p>
                </button>

                <button
                  onClick={() => setRoleModalView('vendor_register')}
                  className="w-full p-4 rounded-2xl border border-[#D95D24] bg-[#D95D24]/10 hover:bg-[#D95D24]/15 text-left transition-all"
                >
                  <p className="font-extrabold text-sm text-[#D95D24]">🛒 Register New Stall (Vendor)</p>
                  <p className="text-xs text-stone-700 mt-0.5">
                    {foundingSlotsRemaining > 0
                      ? `First 10 stalls get 3 Months FREE (${foundingSlotsRemaining} slots left)!`
                      : '₹399/month Vendor Business Console.'}
                  </p>
                </button>

                <button
                  onClick={() => setRoleModalView('vendor_login')}
                  className="w-full p-3.5 rounded-2xl bg-[#1C1917] text-[#FAF6F0] text-left"
                >
                  <p className="font-bold text-xs">🔑 Already Registered Stall? Open Vendor Console →</p>
                </button>
              </div>
            )}

            {roleModalView === 'customer_login' && (
              <form onSubmit={handleCustomerLogin} className="space-y-3 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-3 border border-stone-300 rounded-xl font-semibold outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-Digit Mobile Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="flex-1 p-3 border border-stone-300 rounded-xl font-semibold outline-none"
                  />
                  <button
                    type="button"
                    onClick={triggerCustomerOtp}
                    className="bg-[#D95D24] text-white font-bold px-3.5 rounded-xl shrink-0"
                  >
                    {otpSentCode ? 'Resend' : 'Send OTP'}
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
                    className="w-full p-3 border-2 border-[#16A34A] rounded-xl font-extrabold tracking-widest text-center outline-none"
                  />
                )}

                <input
                  type="text"
                  placeholder="Area / Chowk (e.g. Raja Park, Jaipur)"
                  value={customerArea}
                  onChange={(e) => setCustomerArea(e.target.value)}
                  className="w-full p-3 border border-stone-300 rounded-xl outline-none"
                />

                <label className="flex items-center gap-2 font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={customerLocationConsent}
                    onChange={(e) => setCustomerLocationConsent(e.target.checked)}
                    className="accent-[#16A34A]"
                  />
                  Allow GPS Location Access
                </label>

                <button
                  type="submit"
                  className="w-full bg-[#1C1917] text-[#FAF6F0] font-bold py-3 rounded-2xl"
                >
                  Verify & Continue →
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
                    placeholder="Mobile (demo: 9876543210)"
                    value={vendorLoginPhone}
                    onChange={(e) => setVendorLoginPhone(e.target.value)}
                    className="flex-1 p-3 border border-stone-300 rounded-xl font-semibold outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendVendorLoginOtp}
                    className="px-3.5 py-2.5 rounded-xl bg-[#D95D24] text-white font-bold"
                  >
                    {vendorLoginOtpSent ? 'Resend' : 'Send OTP'}
                  </button>
                </div>

                {vendorLoginOtpSent && (
                  <input
                    type="text"
                    maxLength={4}
                    required
                    placeholder={`Enter OTP (${vendorLoginOtpSent})`}
                    value={vendorLoginOtpInput}
                    onChange={(e) => setVendorLoginOtpInput(e.target.value)}
                    className="w-full p-2.5 border border-[#D95D24] rounded-xl font-mono font-bold tracking-widest text-center outline-none"
                  />
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1C1917] text-[#FAF6F0] font-bold py-3 rounded-2xl"
                >
                  Open Vendor Console →
                </button>
              </form>
            )}

            {roleModalView === 'vendor_register' && (
              <form onSubmit={handleRegisterStall} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Stall Name"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Owner Name"
                    value={regForm.ownerName}
                    onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-Digit Mobile"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleSendRegisterOtp}
                    className="px-3.5 py-2 rounded-xl bg-[#D95D24] text-white font-bold"
                  >
                    {regOtpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                  {regOtpSent && (
                    <span className="font-mono text-[11px] font-bold bg-emerald-50 text-[#16A34A] px-2.5 py-1 rounded-lg">
                      OTP: {regOtpSent}
                    </span>
                  )}
                </div>

                {regOtpSent && (
                  <input
                    type="text"
                    maxLength={4}
                    required
                    placeholder="Enter 4-digit OTP"
                    value={regOtpInput}
                    onChange={(e) => setRegOtpInput(e.target.value)}
                    className="w-full p-2.5 border border-[#16A34A] rounded-xl font-mono font-bold tracking-widest outline-none"
                  />
                )}

                <select
                  value={regForm.category}
                  onChange={(e) => setRegForm({ ...regForm, category: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded-xl bg-white outline-none"
                >
                  {FOOD_CATEGORIES.filter((c) => c.name !== 'All').map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  required
                  placeholder="Chowk / Metro Gate Landmark"
                  value={regForm.landmark}
                  onChange={(e) => setRegForm({ ...regForm, landmark: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegForm({ ...regForm, isVeg: true })}
                    className={`flex-1 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                      regForm.isVeg ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF6F0]'
                    }`}
                  >
                    <DietaryDot mode="veg" size="sm" />
                    <span>Pure Veg</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegForm({ ...regForm, isVeg: false })}
                    className={`flex-1 py-2 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                      !regForm.isVeg ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF6F0]'
                    }`}
                  >
                    <DietaryDot mode="nonveg" size="sm" />
                    <span>Non-Veg</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#D95D24] text-white font-bold py-3 rounded-2xl"
                >
                  Register & Go Live →
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* REPORT STALL MODAL */}
      {reportModalVendor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl border border-stone-200 p-5 space-y-3 shadow-2xl text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1C1917]">Report: {reportModalVendor.name}</h3>
              <button onClick={() => setReportModalVendor(null)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full p-2.5 border border-stone-300 rounded-xl font-bold bg-white"
            >
              <option>Wrong / Old Location</option>
              <option>Stall Closed Today</option>
              <option>Incorrect Prices</option>
            </select>
            <textarea
              rows={2}
              placeholder="Extra details..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-2.5 border border-stone-300 rounded-xl outline-none"
            />
            <button
              onClick={() => {
                setReportModalVendor(null);
                setReportDetails('');
                showToast('Report submitted!', 'success');
              }}
              className="w-full bg-[#DC2626] text-white font-bold py-2.5 rounded-xl"
            >
              Submit Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
