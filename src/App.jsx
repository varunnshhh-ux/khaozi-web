import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MapPin, Search,
  X, Crosshair, Trash2, Phone, MessageCircle,
  QrCode, User, ArrowRight, Menu, SlidersHorizontal, HelpCircle, Settings, Bell,
  ChevronRight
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

const TRANSLATIONS = {
  EN: {
    discover: 'List View',
    liveMap: 'Map',
    saved: 'Saved',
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
// MAIN APPLICATION COMPONENT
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

  // Dietary Preference: 'everything' | 'veg' | 'nonveg'
  const [dietFilter, setDietFilter] = useState('everything');

  // Search Icon Drawer & Filters
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const searchWrapperRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [olaSuggestions, setOlaSuggestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openOnlyFilter, setOpenOnlyFilter] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [activeSheetTab, setActiveSheetTab] = useState('overview');

  // Three-Lines Drawer State (Profile, Settings)
  const [isSideDrawerOpen, setIsSideDrawerOpen] = useState(false);
  const [drawerSection, setDrawerSection] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    email: '',
    photoUrl: ''
  });
  const [autoLocateOnOpen, setAutoLocateOnOpen] = useState(true);
  const [appLanguage, setAppLanguage] = useState('English');
  const [appTheme, setAppTheme] = useState('Light');
  const [activeLegalDoc, setActiveLegalDoc] = useState(null);

  // Bell Notification Popover & Animated Ring State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [bellRingKey, setBellRingKey] = useState(1);
  const [activeVisitTracking, setActiveVisitTracking] = useState(null);
  const [ratingPromptBanner, setRatingPromptBanner] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'n_1',
      title: 'Sharma Ji Special Chaat is live nearby',
      subtitle: 'Metro Gate No. 2, Raja Park Chowk • Open now',
      time: '2m ago',
      unread: true,
      vendorId: 'v_1'
    },
    {
      id: 'n_2',
      title: 'Kullad Chai & Bun Maska moved closer',
      subtitle: 'College Gate No. 1, Bapu Nagar • 0.8 km',
      time: '9m ago',
      unread: true,
      vendorId: 'v_2'
    }
  ]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  // Map Refs
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [activeRouteVendorId, setActiveRouteVendorId] = useState(null);

  // Modals
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [ratingModalVendorId, setRatingModalVendorId] = useState(null);
  const [showAllReviewsList, setShowAllReviewsList] = useState(false);
  const [popupReviewRating, setPopupReviewRating] = useState(0);
  const [popupReviewTitle, setPopupReviewTitle] = useState('');
  const [popupReviewComment, setPopupReviewComment] = useState('');
  const [showWriteReviewForm, setShowWriteReviewForm] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(() => !safeStorage.get(SESSION_KEY, null));
  const [roleModalView, setRoleModalView] = useState('customer_login');
  const [vendorSubMode, setVendorSubMode] = useState('login');

  // Customer Login
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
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
    isVeg: true
  });
  const [regOtpSent, setRegOtpSent] = useState('');
  const [regOtpInput, setRegOtpInput] = useState('');

  // Reviews & Report
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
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

  const triggerPostVisitRatingNotification = (vendor) => {
    if (!vendor) return;
    const notifId = `rate_notif_${Date.now()}`;
    setNotifications((prev) => [
      {
        id: notifId,
        title: `How was ${vendor.name}?`,
        subtitle: 'Tap to give a 5-star rating & quick comment ★',
        time: 'Just now',
        unread: true,
        vendorId: vendor.id,
        actionType: 'rate'
      },
      ...prev
    ]);
    setBellRingKey((k) => k + 1);
    setRatingPromptBanner(vendor);
    setActiveVisitTracking(null);
  };

  // Trigger post-visit rating notification 2.5 mins after reaching/heading to a stall
  useEffect(() => {
    if (!activeVisitTracking?.vendorId) return;
    const targetVendor = vendors.find((v) => v.id === activeVisitTracking.vendorId);
    if (!targetVendor) return;

    const timer = setTimeout(() => {
      triggerPostVisitRatingNotification(targetVendor);
    }, 150000); // 2.5 minutes (150,000 ms)

    return () => clearTimeout(timer);
  }, [activeVisitTracking, vendors]);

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

    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      document.head.appendChild(viewportMeta);
    }
    viewportMeta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    );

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

  // Close search capsule when clicking or tapping anywhere outside
  useEffect(() => {
    if (!isSearchOpen) return;
    const handleOutsideClick = (event) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [isSearchOpen]);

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

  const ratingModalVendor = useMemo(
    () => vendors.find((v) => v.id === ratingModalVendorId) || null,
    [vendors, ratingModalVendorId]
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
        // Ignore
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, userLocation.lat, userLocation.lng]);

  // Initialize Clean Monochrome Leaflet Map on 'map' view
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

    const userPulseIcon = L.divIcon({
      className: 'khaozi-user-gps',
      html: `
        <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(0,0,0,0.22);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
          <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:#000000;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></span>
        </div>
      `,
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: userPulseIcon,
        zIndexOffset: 1000
      }).addTo(map);
    }

    const markersLayer = markersLayerRef.current;
    const activeIds = new Set(processedVendors.map((v) => v.id));

    Object.keys(markerInstancesRef.current).forEach((id) => {
      if (!activeIds.has(id)) {
        markersLayer.removeLayer(markerInstancesRef.current[id]);
        delete markerInstancesRef.current[id];
      }
    });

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

    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const timerId = setTimeout(() => map.invalidateSize(), 200);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [mapReady, activeTab, processedVendors, userLocation, selectedVendorId]);

  useEffect(() => {
    if (activeTab !== 'map' || !mapContainerRef.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
    });
    ro.observe(mapContainerRef.current);
    return () => ro.disconnect();
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        tileLayerRef.current = null;
        userMarkerRef.current = null;
        routePolylineRef.current = null;
        markerInstancesRef.current = {};
      }
    };
  }, [activeTab]);

  // Draw In-App Live Route Line on KHAOZI Map (No Google Maps Redirect)
  useEffect(() => {
    if (!mapReady || !window.L || activeTab !== 'map' || !leafletMapRef.current) return;
    const L = window.L;
    const map = leafletMapRef.current;

    if (routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }

    if (!activeRouteVendorId) return;
    const targetVendor = vendors.find((v) => v.id === activeRouteVendorId);
    if (!targetVendor) return;

    const latlngs = [
      [userLocation.lat, userLocation.lng],
      [targetVendor.lat, targetVendor.lng]
    ];

    const polyline = L.polyline(latlngs, {
      color: '#000000',
      weight: 4.5,
      opacity: 0.9,
      dashArray: '8, 8',
      lineCap: 'round'
    }).addTo(map);

    routePolylineRef.current = polyline;
    map.fitBounds(polyline.getBounds(), { padding: [70, 70], maxZoom: 16 });
  }, [mapReady, activeTab, activeRouteVendorId, userLocation, vendors]);

  // Continuous GPS watch for moving street carts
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
      email: '',
      photoUrl: '',
      area: 'Jaipur'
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
        setSelectedVendorId(null);
        setActiveRouteVendorId(target.id);
        setActiveTab('map');
        setActiveVisitTracking({ vendorId: target.id, startedAt: Date.now() });
      }
    };
    triggerDeviceLocationAccess(openPending);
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
      fullName: found.ownerName,
      phone: cleaned,
      email: '',
      photoUrl: found.photoUrl || '',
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
      photoUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      rating: 5.0,
      followersCount: 1,
      crowdStatus: 'No Wait',
      planType: foundingSlotsRemaining > 0 ? 'FOUNDER_10' : 'REGULAR_399',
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
      fullName: newStall.ownerName,
      phone: cleanPhone,
      email: '',
      photoUrl: newStall.photoUrl || '',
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
    setSelectedVendorId(null);
    setActiveRouteVendorId(vendor.id);
    setActiveTab('map');
    setActiveVisitTracking({ vendorId: vendor.id, startedAt: Date.now() });
    showToast(`Live route to ${vendor.name} started on KHAOZI Map`);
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
      createdAt: 'Just now'
    };
    const existing = selectedVendor.reviews || [];
    updateVendorInDB(selectedVendor.id, { reviews: [newReview, ...existing] });
    setReviewComment('');
    showToast('Review posted');
  };

  const handleAddPopupReview = (e) => {
    e.preventDefault();
    if (!ratingModalVendor || !popupReviewComment.trim()) return;
    const chosenStars = popupReviewRating > 0 ? popupReviewRating : 5;
    const newReview = {
      id: `rev_${Date.now()}`,
      userName: session?.fullName || session?.contact || 'Jaipur Foodie',
      title: popupReviewTitle.trim() || 'Great street food!',
      rating: Number(chosenStars),
      comment: popupReviewComment.trim(),
      createdAt: 'Just now'
    };
    const existing = ratingModalVendor.reviews || [];
    const nextReviews = [newReview, ...existing];
    const totalSum =
      (ratingModalVendor.rating || 4.9) * Math.max(1, existing.length) + Number(chosenStars);
    const nextAvg = Number((totalSum / (Math.max(1, existing.length) + 1)).toFixed(1));
    updateVendorInDB(ratingModalVendor.id, { reviews: nextReviews, rating: nextAvg });
    setPopupReviewTitle('');
    setPopupReviewComment('');
    setShowWriteReviewForm(false);
    showToast('Rating & comment posted');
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

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextPhoto = reader.result;
        setProfileForm((prev) => ({ ...prev, photoUrl: nextPhoto }));
        if (session) {
          updateSession({ ...session, photoUrl: nextPhoto });
          showToast('Profile photo updated');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfileDetails = (e) => {
    e.preventDefault();
    const updatedName = profileForm.name.trim() || session?.contact || 'Jaipur Foodie';
    const updatedPhone = profileForm.phone.replace(/\D/g, '') || session?.phone || '';
    const updatedEmail = profileForm.email.trim();
    const nextSession = {
      ...(session || { role: 'customer' }),
      contact: updatedName,
      fullName: updatedName,
      phone: updatedPhone,
      email: updatedEmail,
      photoUrl: profileForm.photoUrl || session?.photoUrl || ''
    };
    updateSession(nextSession);
    setIsEditingProfile(false);
    showToast('Profile saved');
  };

  return (
    <div
      className={`${
        activeTab === 'map'
          ? 'fixed inset-0 h-[100dvh] w-screen overflow-hidden overscroll-none flex flex-col'
          : 'min-h-screen'
      } bg-white text-black antialiased selection:bg-black selection:text-white`}
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      <style>{`
        html, body {
          overscroll-behavior: none;
          touch-action: manipulation;
        }
        input, select, textarea {
          font-size: 16px !important;
        }
        .khaozi-mono-tiles {
          filter: grayscale(100%) contrast(1.22) brightness(1.03);
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .khaozi-spring-pill {
          transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1), width 0.38s cubic-bezier(0.32, 0.72, 0, 1);
        }
        .khaozi-capsule-shadow {
          box-shadow: 0 10px 28px -6px rgba(0, 0, 0, 0.10), 0 2px 6px -1px rgba(0, 0, 0, 0.05);
        }
        @keyframes khaoziBellSwing {
          0% { transform: rotate(0deg); }
          15% { transform: rotate(16deg); }
          30% { transform: rotate(-14deg); }
          45% { transform: rotate(10deg); }
          60% { transform: rotate(-8deg); }
          75% { transform: rotate(4deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes khaoziBadgePop {
          0% { transform: scale(0.5); }
          70% { transform: scale(1.18); }
          100% { transform: scale(1); }
        }
        @keyframes khaoziStackExpand {
          0% { opacity: 0; transform: translateY(18px) scale(0.94); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes khaoziCropPillRise {
          0% { opacity: 0; transform: translateY(-10px) scale(0.92); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .khaozi-bell-ring {
          transform-origin: 50% 15%;
          animation: khaoziBellSwing 0.75s cubic-bezier(0.32, 0.72, 0, 1);
        }
        .khaozi-badge-pop {
          animation: khaoziBadgePop 0.35s cubic-bezier(0.32, 0.72, 0, 1);
        }
        .khaozi-stack-expand {
          animation: khaoziStackExpand 0.42s cubic-bezier(0.32, 0.72, 0, 1) forwards;
        }
        .khaozi-crop-pill-rise {
          animation: khaoziCropPillRise 0.46s cubic-bezier(0.32, 0.72, 0, 1) forwards;
        }
      `}</style>

      {/* MINIMAL TOAST */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] px-5 py-3 rounded-lg shadow-xl text-xs font-medium tracking-tight transition-all ${
            toastMessage.type === 'error'
              ? 'bg-[#DC2626] text-white'
              : 'bg-black text-white border border-white/15'
          }`}
        >
          {toastMessage.text}
        </div>
      )}

      {/* POST-VISIT 2-MIN RATING NOTIFICATION CAPSULE */}
      {ratingPromptBanner && !ratingModalVendor && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[65] w-[92vw] max-w-md bg-black text-white border border-white/15 rounded-full p-2 pl-3.5 shadow-2xl flex items-center justify-between gap-2.5 khaozi-stack-expand">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={ratingPromptBanner.photoUrl}
              alt={ratingPromptBanner.name}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-white/20"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">
                Enjoyed {ratingPromptBanner.name}?
              </p>
              <p className="text-[11px] text-white/70 truncate">
                Tap to rate your experience ★
              </p>
            </div>
          </div>

              <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const target = ratingPromptBanner;
                setRatingPromptBanner(null);
                setRatingModalVendorId(target.id);
                setShowAllReviewsList(false);
                setPopupReviewRating(0);
                setShowWriteReviewForm(false);
              }}
              className="bg-white text-black hover:bg-neutral-200 text-[11px] font-extrabold px-3.5 py-2 rounded-full transition-transform active:scale-95"
            >
              Rate ★
            </button>
            <button
              type="button"
              onClick={() => setRatingPromptBanner(null)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* CRISP WHITE MINIMAL KHAOZI HEADER                                    */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 shrink-0 bg-white/95 backdrop-blur-md text-black border-b border-neutral-200">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* LEFT: THREE-LINES MENU DRAWER + KHAOZI + NAVIGATION */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => {
                  setDrawerSection('profile');
                  setIsNotifOpen(false);
                  setBellRingKey((k) => k + 1);
                  setIsSideDrawerOpen(true);
                }}
                className="w-9 h-9 rounded-full bg-white border border-neutral-200/90 hover:border-black text-black flex items-center justify-center transition-all duration-300 active:scale-95 shrink-0 khaozi-capsule-shadow"
                title="Menu"
              >
                <Menu className="w-4 h-4 text-black" />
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

          {/* RIGHT: CONTINUOUS DRIBBBLE SPRING-MORPHING SEARCH CAPSULE (NO CROSS) */}
          <div ref={searchWrapperRef} className="relative flex items-center justify-end h-9 shrink-0">
            <div
              onClick={() => {
                if (!isSearchOpen) {
                  setIsSearchOpen(true);
                  setTimeout(() => searchInputRef.current?.focus(), 120);
                }
              }}
              className={`relative flex items-center bg-white border border-neutral-200/90 khaozi-capsule-shadow rounded-full h-9 overflow-hidden ${
                isSearchOpen
                  ? 'w-[215px] sm:w-72 px-3.5 border-neutral-300'
                  : 'w-9 px-0 justify-center cursor-pointer hover:border-neutral-300 active:scale-95'
              }`}
              style={{
                transition:
                  'width 0.42s cubic-bezier(0.32, 0.72, 0, 1), padding 0.42s cubic-bezier(0.32, 0.72, 0, 1), border-color 0.3s ease, transform 0.2s ease'
              }}
              title="Search & Categories"
            >
              <Search
                className={`w-4 h-4 shrink-0 transition-colors duration-300 ${
                  isSearchOpen ? 'text-neutral-400 mr-2' : 'text-black'
                }`}
              />

              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                tabIndex={isSearchOpen ? 0 : -1}
                className={`bg-transparent text-black font-medium outline-none transition-all duration-300 ${
                  isSearchOpen ? 'w-full opacity-100' : 'w-0 opacity-0 pointer-events-none'
                }`}
              />

              {!isSearchOpen && selectedCategory !== 'All' && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-black" />
              )}
            </div>

            {/* Smooth Spring-Animated Search Dropdown */}
            <div
              className={`absolute right-0 top-11 w-72 sm:w-80 bg-white text-black rounded-2xl khaozi-capsule-shadow border border-neutral-200 overflow-hidden z-50 origin-top-right transition-all duration-300 ${
                isSearchOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
              }`}
              style={{ transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)' }}
            >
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
      {/* VIEW 1: CLEAN LIST VIEW (FILTER PILL + 3-WAY DIETARY CAPSULE)        */}
      {/* ==================================================================== */}
      {(activeTab === 'home' || activeTab === 'saved') && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {activeTab === 'home' && (
            <div className="relative flex items-center flex-wrap gap-2.5 py-1">
              <button
                onClick={() => setIsFilterMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-neutral-200/90 hover:border-black text-black khaozi-capsule-shadow transition-all duration-300 active:scale-95"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
              </button>

              {/* Dribbble 3-Option Sliding Capsule: All | Veg | Non-Veg */}
              <div className="relative grid grid-cols-3 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow text-xs font-semibold">
                <div
                  className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full pointer-events-none transition-colors duration-300"
                  style={{
                    width: 'calc((100% - 8px) / 3)',
                    backgroundColor:
                      dietFilter === 'veg'
                        ? '#16A34A'
                        : dietFilter === 'nonveg'
                        ? '#DC2626'
                        : '#000000',
                    transform: `translateX(${
                      dietFilter === 'veg' ? 100 : dietFilter === 'nonveg' ? 200 : 0
                    }%)`
                  }}
                />
                {[
                  { id: 'everything', label: 'All' },
                  { id: 'veg', label: 'Veg' },
                  { id: 'nonveg', label: 'Non-Veg' }
                ].map((opt) => {
                  const isActive = dietFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setDietFilter(opt.id)}
                      className={`relative z-10 px-3.5 py-1 rounded-full transition-colors duration-300 whitespace-nowrap ${
                        isActive ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {selectedCategory !== 'All' && (
                <button
                  onClick={() => setSelectedCategory('All')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-black text-white khaozi-capsule-shadow transition-all duration-300 active:scale-95"
                >
                  <span>{selectedCategory.split(' / ')[0]}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {openOnlyFilter && (
                <button
                  onClick={() => setOpenOnlyFilter(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-black text-white khaozi-capsule-shadow transition-all duration-300 active:scale-95"
                >
                  <span>Open now</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {isFilterMenuOpen && (
                <div className="absolute left-0 top-12 w-72 sm:w-80 bg-white border border-neutral-200 rounded-2xl p-4 khaozi-capsule-shadow z-30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      Filter Stalls
                    </span>
                    <button
                      onClick={() => setIsFilterMenuOpen(false)}
                      className="text-neutral-400 hover:text-black"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <button
                      onClick={() => setOpenOnlyFilter(!openOnlyFilter)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                        openOnlyFilter
                          ? 'bg-black text-white'
                          : 'bg-[#F6F6F6] text-neutral-600 hover:text-black'
                      }`}
                    >
                      Open now only
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-neutral-100">
                    {FOOD_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setIsFilterMenuOpen(false);
                        }}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-300 ${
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
              )}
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
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRatingModalVendorId(v.id);
                            setShowAllReviewsList(false);
                            setPopupReviewRating(0);
                            setPopupReviewTitle('');
                            setPopupReviewComment('');
                            setShowWriteReviewForm(false);
                          }}
                          className="absolute top-3 right-3 bg-black hover:bg-neutral-800 text-white px-3 py-1 rounded-full text-[11px] font-semibold khaozi-capsule-shadow transition-transform active:scale-95"
                          title="Tap to view ratings & comments"
                        >
                          {v.rating} ★
                        </button>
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
        <div className="relative flex-1 min-h-0 w-full overflow-hidden overscroll-none bg-neutral-100">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* In-App Live Route Navigation Bar */}
          {activeRouteVendorId && (() => {
            const routeVendor = vendors.find((v) => v.id === activeRouteVendorId);
            if (!routeVendor) return null;
            const distKm = calculateDistanceKm(
              userLocation.lat,
              userLocation.lng,
              routeVendor.lat,
              routeVendor.lng
            );
            const walkMins = Math.max(2, Math.round(distKm * 12));
            return (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-[92vw] max-w-md bg-black text-white rounded-full p-2 pl-4 shadow-2xl border border-white/15 flex items-center justify-between gap-2.5 khaozi-stack-expand">
                <div
                  onClick={() => {
                    setSelectedVendorId(routeVendor.id);
                    setActiveSheetTab('overview');
                  }}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <p className="text-xs font-extrabold truncate">{routeVendor.name}</p>
                  <p className="text-[11px] text-white/75 truncate">
                    {distKm.toFixed(1)} km • ~{walkMins} min away • {routeVendor.landmark}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRouteVendorId(null);
                    showToast('Route ended');
                  }}
                  className="bg-white text-black hover:bg-neutral-200 text-[11px] font-extrabold px-3.5 py-2 rounded-full shrink-0 active:scale-95 transition-transform"
                >
                  End Route
                </button>
              </div>
            );
          })()}

          {/* Bottom-Right Single GPS Button */}
          <div className="absolute bottom-6 right-5 z-20">
            <button
              onClick={() => triggerDeviceLocationAccess()}
              className="bg-white border border-neutral-200/90 hover:border-black active:scale-95 transition-all khaozi-capsule-shadow p-3.5 rounded-full text-black"
              title="My Location"
            >
              <Crosshair className={`w-5 h-5 ${isLocatingUser ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* THREE-LINES SLIDE DRAWER (PROFILE, SETTINGS — SPRING PHYSICS)        */}
      {/* ==================================================================== */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          isSideDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={() => {
            setIsSideDrawerOpen(false);
            setIsNotifOpen(false);
          }}
          className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        />
        <aside
          className="absolute top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl p-5 flex flex-col justify-between"
          style={{
            transition: 'transform 0.38s cubic-bezier(0.32, 0.72, 0, 1)',
            transform: isSideDrawerOpen ? 'translateX(0%)' : 'translateX(-105%)'
          }}
        >
          <div className="space-y-5 relative">
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold tracking-tight">KHAOZI</span>

              {/* Animated Notification Bell + Red Count Badge */}
              <div className="relative">
                <button
                  onClick={() => {
                    setBellRingKey((k) => k + 1);
                    setIsNotifOpen((prev) => !prev);
                  }}
                  className="relative w-10 h-10 rounded-full bg-white border border-neutral-200/90 hover:border-black flex items-center justify-center transition-all duration-300 active:scale-90 khaozi-capsule-shadow"
                  title="Notifications"
                >
                  <Bell
                    key={bellRingKey}
                    className="w-[18px] h-[18px] text-black khaozi-bell-ring"
                  />
                  {unreadNotifCount > 0 && (
                    <span
                      key={`badge-${bellRingKey}`}
                      className="khaozi-badge-pop absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-sm"
                    >
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                {/* Notification List Popover */}
                <div
                  className={`absolute right-0 top-12 w-72 bg-white border border-neutral-200/90 rounded-3xl p-3.5 khaozi-capsule-shadow z-40 origin-top-right transition-all duration-300 ${
                    isNotifOpen
                      ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
                  }`}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)' }}
                >
                  <div className="flex items-center justify-between px-1 pb-2.5 border-b border-neutral-100">
                    <span className="text-xs font-bold text-black">Notifications</span>
                    <div className="flex items-center gap-2">
                      {activeVisitTracking && (
                        <button
                          type="button"
                          onClick={() => {
                            const v = vendors.find((item) => item.id === activeVisitTracking.vendorId);
                            if (v) {
                              setIsNotifOpen(false);
                              setIsSideDrawerOpen(false);
                              triggerPostVisitRatingNotification(v);
                            }
                          }}
                          className="text-[10px] font-bold bg-black text-white px-2.5 py-1 rounded-full"
                        >
                          Test 2m Rate
                        </button>
                      )}
                      {unreadNotifCount > 0 && (
                        <button
                          onClick={() =>
                            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                          }
                          className="text-[11px] font-semibold text-neutral-400 hover:text-black transition-colors"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-neutral-100 max-h-60 overflow-y-auto">
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                          );
                          setIsNotifOpen(false);
                          setIsSideDrawerOpen(false);
                          if (item.actionType === 'rate' && item.vendorId) {
                            setRatingPromptBanner(null);
                            setRatingModalVendorId(item.vendorId);
                            setShowAllReviewsList(false);
                            setPopupReviewRating(0);
                            setShowWriteReviewForm(false);
                          } else if (item.vendorId) {
                            setActiveTab('map');
                            setSelectedVendorId(item.vendorId);
                            setActiveSheetTab('overview');
                          }
                        }}
                        className="w-full py-2.5 px-1.5 text-left hover:bg-[#F6F6F6] rounded-2xl transition-colors flex items-start gap-2.5"
                      >
                        <span
                          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 transition-colors ${
                            item.unread ? 'bg-[#EF4444]' : 'bg-neutral-200'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-black leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">{item.time}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Dribbble Vertical Spring-Sliding Capsule Menu: Profile | Settings */}
            <div className="relative flex flex-col bg-white border border-neutral-200/90 rounded-3xl p-1.5 khaozi-capsule-shadow text-xs font-semibold">
              <div
                className="khaozi-spring-pill absolute left-1.5 right-1.5 top-1.5 rounded-full bg-black pointer-events-none"
                style={{
                  height: 'calc((100% - 12px) / 2)',
                  transform: `translateY(${drawerSection === 'settings' ? 100 : 0}%)`
                }}
              />
              {[
                { id: 'profile', label: 'Profile', icon: User },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((tab) => {
                const IconComp = tab.icon;
                const isSelected = drawerSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setDrawerSection(tab.id)}
                    className={`relative z-10 flex items-center gap-3 px-4 py-3 rounded-full text-left transition-colors duration-300 ${
                      isSelected ? 'text-white' : 'text-neutral-500 hover:text-black'
                    }`}
                  >
                    <IconComp className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Drawer Tab Content */}
            {drawerSection === 'profile' && (
              <div className="space-y-3 text-xs pt-1 max-h-[55vh] overflow-y-auto no-scrollbar">
                {session ? (
                  isEditingProfile ? (
                    <form
                      onSubmit={handleSaveProfileDetails}
                      className="p-4 rounded-2xl bg-[#F6F6F6] space-y-2.5"
                    >
                      <div className="flex items-center gap-3 pb-1">
                        <div className="w-12 h-12 rounded-full bg-black text-white overflow-hidden flex items-center justify-center font-bold text-sm shrink-0">
                          {profileForm.photoUrl || session.photoUrl ? (
                            <img
                              src={profileForm.photoUrl || session.photoUrl}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (profileForm.name || session.contact || 'K')[0].toUpperCase()
                          )}
                        </div>
                        <label className="px-3.5 py-1.5 rounded-full bg-white border border-neutral-200 font-semibold text-black cursor-pointer hover:border-black transition-colors">
                          <span>Change Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProfilePhotoUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full p-2.5 bg-white rounded-xl font-medium text-black border border-neutral-200 outline-none"
                      />
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="Phone Number"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full p-2.5 bg-white rounded-xl font-medium text-black border border-neutral-200 outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full p-2.5 bg-white rounded-xl font-medium text-black border border-neutral-200 outline-none"
                      />

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="w-full bg-white border border-neutral-200 text-black font-semibold py-2.5 rounded-full"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="w-full bg-black text-white font-semibold py-2.5 rounded-full khaozi-capsule-shadow"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="p-4 rounded-2xl bg-[#F6F6F6] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <label
                              className="relative w-12 h-12 rounded-full bg-black text-white overflow-hidden flex items-center justify-center font-extrabold text-base shrink-0 cursor-pointer group"
                              title="Tap to upload profile photo"
                            >
                              {session.photoUrl ? (
                                <img
                                  src={session.photoUrl}
                                  alt={session.contact}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                (session.contact || 'K')[0].toUpperCase()
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleProfilePhotoUpload}
                                className="hidden"
                              />
                            </label>
                            <div className="min-w-0">
                              <p className="font-extrabold text-sm text-black truncate">
                                {session.fullName || session.contact}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {session.role === 'vendor' ? 'Shopkeeper' : 'Customer'}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setProfileForm({
                                name: session.fullName || session.contact || '',
                                phone: session.phone || '',
                                email: session.email || '',
                                photoUrl: session.photoUrl || ''
                              });
                              setIsEditingProfile(true);
                            }}
                            className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 hover:border-black text-[11px] font-semibold text-black shrink-0"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-neutral-200/70 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-400 font-semibold">Name</span>
                            <span className="font-semibold text-black">
                              {session.fullName || session.contact}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-400 font-semibold">Phone</span>
                            <span className="font-semibold text-black">
                              {session.phone ? `+91 ${session.phone}` : 'Not added'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-400 font-semibold">Email</span>
                            <span className="font-semibold text-black truncate max-w-[165px]">
                              {session.email || 'Add email'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setIsSideDrawerOpen(false);
                          handleLogout();
                          setRoleModalView('customer_login');
                          setShowRoleModal(true);
                        }}
                        className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                      >
                        Log out
                      </button>
                    </>
                  )
                ) : (
                  <div className="p-4 rounded-2xl bg-[#F6F6F6] space-y-3">
                    <p className="text-neutral-600">Sign in to manage your profile, photo, and saved carts.</p>
                    <button
                      onClick={() => {
                        setIsSideDrawerOpen(false);
                        setRoleModalView('customer_login');
                        setShowRoleModal(true);
                      }}
                      className="w-full bg-black text-white font-semibold py-3 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                    >
                      Sign in
                    </button>
                  </div>
                )}
              </div>
            )}

            {drawerSection === 'settings' && (
              <div className="space-y-2 text-xs pt-1 max-h-[55vh] overflow-y-auto no-scrollbar pr-0.5">
                {/* Language */}
                <div className="p-3.5 rounded-2xl bg-[#F6F6F6] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-black">Language</p>
                    <p className="text-neutral-500 text-[11px]">{appLanguage}</p>
                  </div>
                  <button
                    onClick={() => {
                      const nextLang = appLanguage === 'English' ? 'हिन्दी' : 'English';
                      setAppLanguage(nextLang);
                      showToast(`Language: ${nextLang}`);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-black text-white font-semibold active:scale-95 transition-transform"
                  >
                    {appLanguage === 'English' ? 'EN' : 'HI'}
                  </button>
                </div>

                {/* Theme */}
                <div className="p-3.5 rounded-2xl bg-[#F6F6F6] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-black">Theme</p>
                    <p className="text-neutral-500 text-[11px]">{appTheme} Monochrome</p>
                  </div>
                  <button
                    onClick={() => {
                      const nextTheme = appTheme === 'Light' ? 'Auto' : 'Light';
                      setAppTheme(nextTheme);
                      showToast(`Theme: ${nextTheme}`);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-white text-black font-semibold border border-neutral-200 active:scale-95 transition-transform"
                  >
                    {appTheme}
                  </button>
                </div>

                {/* Auto-locate GPS */}
                <div className="p-3.5 rounded-2xl bg-[#F6F6F6] flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-black">Auto-locate GPS</p>
                    <p className="text-neutral-500 text-[11px]">Center map on open</p>
                  </div>
                  <button
                    onClick={() => setAutoLocateOnOpen(!autoLocateOnOpen)}
                    className={`px-3.5 py-1.5 rounded-full font-semibold transition-all duration-300 ${
                      autoLocateOnOpen
                        ? 'bg-black text-white'
                        : 'bg-white text-neutral-500 border border-neutral-200'
                    }`}
                  >
                    {autoLocateOnOpen ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Login & Security */}
                <button
                  onClick={() => {
                    setIsSideDrawerOpen(false);
                    setRoleModalView('customer_login');
                    setShowRoleModal(true);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#F6F6F6] hover:bg-neutral-200/70 flex items-center justify-between text-left transition-colors"
                >
                  <div>
                    <p className="font-semibold text-black">Login &amp; Security</p>
                    <p className="text-neutral-500 text-[11px]">
                      {session ? `Verified • +91 ${session.phone}` : 'OTP & account access'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </button>

                {/* Help & Support (Moved inside Settings) */}
                <a
                  href="https://wa.me/919876543210?text=Hi%20KHAOZI%20Help%20%26%20Support"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-3.5 rounded-2xl bg-[#F6F6F6] hover:bg-neutral-200/70 flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-black shrink-0" />
                    <div>
                      <p className="font-semibold text-black">Help &amp; Support</p>
                      <p className="text-neutral-500 text-[11px]">Chat on WhatsApp &amp; FAQs</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </a>

                {/* Terms & Conditions */}
                <button
                  onClick={() => setActiveLegalDoc('terms')}
                  className="w-full p-3.5 rounded-2xl bg-[#F6F6F6] hover:bg-neutral-200/70 flex items-center justify-between text-left transition-colors"
                >
                  <span className="font-semibold text-black">Terms &amp; Conditions</span>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </button>

                {/* Privacy Policy */}
                <button
                  onClick={() => setActiveLegalDoc('privacy')}
                  className="w-full p-3.5 rounded-2xl bg-[#F6F6F6] hover:bg-neutral-200/70 flex items-center justify-between text-left transition-colors"
                >
                  <span className="font-semibold text-black">Privacy Policy</span>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </button>

                {/* Version 0.1 */}
                <div className="p-3.5 rounded-2xl bg-[#F6F6F6] flex items-center justify-between">
                  <span className="font-semibold text-black">App Version</span>
                  <span className="px-3 py-1 rounded-full bg-white text-black font-bold border border-neutral-200 text-[11px]">
                    Version 0.1
                  </span>
                </div>
              </div>
            )}
          </div>

          <p className="text-[11px] text-neutral-400">KHAOZI • Version 0.1</p>
        </aside>
      </div>

      {/* LEGAL DOC MODAL (TERMS & CONDITIONS / PRIVACY POLICY) */}
      {activeLegalDoc && (
        <div
          onClick={() => setActiveLegalDoc(null)}
          className="fixed inset-0 z-[75] bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-black">
                {activeLegalDoc === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'}
              </h3>
              <button
                onClick={() => setActiveLegalDoc(null)}
                className="w-8 h-8 rounded-full bg-[#F6F6F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-neutral-600 leading-relaxed">
              {activeLegalDoc === 'terms'
                ? 'KHAOZI connects food lovers with live street-food vendors in real time. Stall timings, menu prices, and live GPS locations are updated directly by registered vendors.'
                : 'Your live GPS coordinates are used strictly to calculate distance to nearby street-food carts and are never sold or shared with third parties.'}
            </p>
            <button
              onClick={() => setActiveLegalDoc(null)}
              className="w-full bg-black text-white font-semibold py-3 rounded-full khaozi-capsule-shadow"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 3: VENDOR CONSOLE (MONOCHROME)                                  */}
      {/* ==================================================================== */}
      {activeTab.startsWith('vendor_') && managingVendor && (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          {activeTab === 'vendor_gps' && (
            <div className="space-y-4 text-xs">
              <div className="p-5 rounded-2xl border border-neutral-200 flex items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-black">{managingVendor.name}</p>
                  <p className="text-neutral-500 mt-0.5">{managingVendor.landmark}</p>
                </div>
                <button
                  onClick={() => handleToggleVendorOnline(managingVendor)}
                  className={`px-5 py-2.5 rounded-full font-semibold transition-all duration-300 khaozi-capsule-shadow active:scale-95 ${
                    managingVendor.isOnline !== false
                      ? 'bg-black text-white'
                      : 'bg-[#F6F6F6] text-neutral-600 border border-neutral-200'
                  }`}
                >
                  {managingVendor.isOnline !== false ? 'Online' : 'Offline'}
                </button>
              </div>

              <div className="p-5 rounded-2xl border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-black">Live Moving Cart GPS</p>
                    <p className="text-neutral-500 text-[11px]">
                      Auto-updates your moving cart pin on customer maps
                    </p>
                  </div>
                  <button
                    onClick={() => setIsLiveTrackingCart((prev) => !prev)}
                    className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 khaozi-capsule-shadow active:scale-95 ${
                      isLiveTrackingCart
                        ? 'bg-black text-white'
                        : 'bg-[#F6F6F6] text-black border border-neutral-200'
                    }`}
                  >
                    {isLiveTrackingCart ? 'Tracking Live' : 'Start Auto-Track'}
                  </button>
                </div>

                <input
                  type="text"
                  placeholder={`Landmark (${managingVendor.landmark})`}
                  value={vendorLandmarkInput}
                  onChange={(e) => setVendorLandmarkInput(e.target.value)}
                  className="w-full p-3.5 bg-[#F6F6F6] rounded-xl font-medium outline-none"
                />
                <button
                  onClick={() => handleVendorImHereBroadcast(managingVendor)}
                  disabled={isBroadcastingGps}
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                >
                  {isBroadcastingGps ? 'Updating GPS...' : "I'm Here — Pin Current Spot"}
                </button>
              </div>

              <form
                onSubmit={handleSaveVendorDetails}
                className="p-5 rounded-2xl border border-neutral-200 space-y-3"
              >
                <p className="font-bold text-sm text-black">Hours & Special</p>
                <input
                  type="text"
                  placeholder={`Hours (${managingVendor.openingHours})`}
                  value={vendorHoursInput}
                  onChange={(e) => setVendorHoursInput(e.target.value)}
                  className="w-full p-3.5 bg-[#F6F6F6] rounded-xl outline-none"
                />
                <input
                  type="text"
                  placeholder={`Today's special (${managingVendor.todaysSpecial})`}
                  value={vendorSpecialInput}
                  onChange={(e) => setVendorSpecialInput(e.target.value)}
                  className="w-full p-3.5 bg-[#F6F6F6] rounded-xl outline-none"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F6F6F6] font-semibold cursor-pointer">
                  <span>Upload Stall Photo</span>
                  <input type="file" accept="image/*" onChange={handleVendorPhotoUpload} className="hidden" />
                </label>
                <button
                  type="submit"
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                >
                  Save Details
                </button>
              </form>
            </div>
          )}

          {activeTab === 'vendor_menu' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={handleAddMenuItem}
                className="p-5 rounded-2xl border border-neutral-200 space-y-3"
              >
                <p className="font-bold text-sm text-black">Menu Items</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Item name"
                    value={newMenuItemName}
                    onChange={(e) => setNewMenuItemName(e.target.value)}
                    className="flex-1 p-3 bg-[#F6F6F6] rounded-xl outline-none"
                  />
                  <input
                    type="number"
                    required
                    placeholder="₹"
                    value={newMenuItemPrice}
                    onChange={(e) => setNewMenuItemPrice(e.target.value)}
                    className="w-24 p-3 bg-[#F6F6F6] rounded-xl outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-black text-white font-semibold px-5 rounded-full khaozi-capsule-shadow"
                  >
                    Add
                  </button>
                </div>
                <div className="divide-y divide-neutral-100">
                  {(managingVendor.menu || []).map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <span className="font-medium text-black">{item.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold">₹{item.price}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMenuItem(idx)}
                          className="text-neutral-400 hover:text-black"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </form>

              <form
                onSubmit={handlePublishOffer}
                className="p-5 rounded-2xl border border-neutral-200 space-y-3"
              >
                <p className="font-bold text-sm text-black">Publish Deal</p>
                <input
                  type="text"
                  required
                  placeholder="Offer title"
                  value={newOfferTitle}
                  onChange={(e) => setNewOfferTitle(e.target.value)}
                  className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Badge (e.g. ₹20 OFF)"
                    value={newOfferDiscount}
                    onChange={(e) => setNewOfferDiscount(e.target.value)}
                    className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Code (e.g. KHAOZI20)"
                    value={newOfferCode}
                    onChange={(e) => setNewOfferCode(e.target.value)}
                    className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-black text-white font-semibold py-3.5 rounded-full khaozi-capsule-shadow"
                >
                  Publish Offer
                </button>
              </form>
            </div>
          )}

          {activeTab === 'vendor_qr' && (
            <div className="p-6 rounded-2xl border border-neutral-200 text-center space-y-4 text-xs">
              <QrCode className="w-16 h-16 mx-auto text-black" />
              <div>
                <p className="text-base font-bold text-black">{managingVendor.name}</p>
                <p className="text-neutral-500 mt-0.5">{managingVendor.landmark}</p>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-black text-white font-semibold px-6 py-3 rounded-full khaozi-capsule-shadow"
              >
                Print Stall QR
              </button>
            </div>
          )}

          {activeTab === 'vendor_stats' && (
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-5 rounded-2xl border border-neutral-200">
                <p className="text-2xl font-extrabold text-black">{managingVendor.profileViews || 0}</p>
                <p className="text-neutral-500 mt-1">Views</p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200">
                <p className="text-2xl font-extrabold text-black">
                  {managingVendor.directionRequests || 0}
                </p>
                <p className="text-neutral-500 mt-1">Directions</p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-200">
                <p className="text-2xl font-extrabold text-black">{managingVendor.followersCount || 0}</p>
                <p className="text-neutral-500 mt-1">Saved</p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* STALL DETAIL POPUP SHEET (LOCATION, CALL, WHATSAPP, MENU, REVIEWS)   */}
      {/* ==================================================================== */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col">
            <div className="relative h-44 bg-neutral-100 shrink-0">
              <img
                src={selectedVendor.photoUrl}
                alt={selectedVendor.name}
                className={`w-full h-full object-cover ${
                  selectedVendor.isOnline === false ? 'grayscale opacity-75' : ''
                }`}
              />
              <button
                onClick={() => setSelectedVendorId(null)}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 text-black flex items-center justify-center khaozi-capsule-shadow"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRatingModalVendorId(selectedVendor.id);
                  setShowAllReviewsList(false);
                  setPopupReviewRating(0);
                  setPopupReviewTitle('');
                  setPopupReviewComment('');
                  setShowWriteReviewForm(false);
                }}
                className="absolute bottom-3 right-4 bg-black hover:bg-neutral-800 text-white px-3.5 py-1 rounded-full text-[11px] font-semibold khaozi-capsule-shadow transition-transform active:scale-95"
              >
                {selectedVendor.rating} ★ Reviews
              </button>
              <div className="absolute bottom-3 left-4 bg-white/95 backdrop-blur-sm px-3.5 py-1 rounded-full text-[11px] font-semibold text-black khaozi-capsule-shadow">
                {selectedVendor.isOnline !== false
                  ? userLocation
                    ? `${calculateDistanceKm(
                        userLocation.lat,
                        userLocation.lng,
                        selectedVendor.lat,
                        selectedVendor.lng
                      ).toFixed(1)} km away`
                    : `${selectedVendor.rating} ★`
                  : 'Offline'}
              </div>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto text-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    {selectedVendor.category}
                  </p>
                  <h3 className="text-lg font-extrabold text-black mt-0.5">{selectedVendor.name}</h3>
                  <p className="text-neutral-600 mt-0.5">{selectedVendor.landmark}</p>
                </div>
                <button
                  onClick={(e) => toggleFollowVendor(selectedVendor.id, e)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 khaozi-capsule-shadow shrink-0 ${
                    followedVendorIds.includes(selectedVendor.id)
                      ? 'bg-black text-white'
                      : 'bg-white border border-neutral-200 text-black'
                  }`}
                >
                  {followedVendorIds.includes(selectedVendor.id) ? 'Saved' : 'Save'}
                </button>
              </div>

              {/* Action Capsule Pills: Location, Call, WhatsApp */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleGetDirections(selectedVendor)}
                  className="bg-black text-white font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 khaozi-capsule-shadow active:scale-95 transition-transform"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Location</span>
                </button>

                {selectedVendor.phone ? (
                  <a
                    href={`tel:${selectedVendor.phone}`}
                    className="bg-white border border-neutral-200 hover:border-black text-black font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 khaozi-capsule-shadow active:scale-95 transition-all"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                ) : (
                  <span className="bg-neutral-100 text-neutral-400 font-semibold py-3 rounded-full flex items-center justify-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>No Phone</span>
                  </span>
                )}

                {selectedVendor.phone ? (
                  <a
                    href={`https://wa.me/91${selectedVendor.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hi ${selectedVendor.name}, are you currently open at ${selectedVendor.landmark}?`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white border border-neutral-200 hover:border-black text-black font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 khaozi-capsule-shadow active:scale-95 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <button
                    onClick={(e) => handleShareStall(selectedVendor, e)}
                    className="bg-white border border-neutral-200 hover:border-black text-black font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 khaozi-capsule-shadow active:scale-95 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                )}
              </div>

              {/* Dribbble Sliding Capsule Tabs: Overview | Menu | Reviews */}
              <div className="relative grid grid-cols-3 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow">
                <div
                  className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                  style={{
                    width: 'calc((100% - 8px) / 3)',
                    transform: `translateX(${
                      activeSheetTab === 'menu' ? 100 : activeSheetTab === 'reviews' ? 200 : 0
                    }%)`
                  }}
                />
                {['overview', 'menu', 'reviews'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveSheetTab(tab)}
                    className={`relative z-10 py-1.5 rounded-full font-semibold capitalize transition-colors duration-300 ${
                      activeSheetTab === tab ? 'text-white' : 'text-neutral-400 hover:text-black'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeSheetTab === 'overview' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-[#F6F6F6] space-y-1">
                    <p className="text-neutral-400 text-[11px] font-semibold">Hours & Special</p>
                    <p className="font-semibold text-black">{selectedVendor.openingHours}</p>
                    <p className="text-neutral-600">{selectedVendor.todaysSpecial}</p>
                  </div>
                  <button
                    onClick={() => {
                      setReportModalVendor(selectedVendor);
                      setSelectedVendorId(null);
                    }}
                    className="text-neutral-400 hover:text-black underline"
                  >
                    Report wrong location or closed stall
                  </button>
                </div>
              )}

              {activeSheetTab === 'menu' && (
                <div className="divide-y divide-neutral-100">
                  {(selectedVendor.menu || []).map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <span className="font-medium text-black">{item.name}</span>
                      <span className="font-bold">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSheetTab === 'reviews' && (
                <div className="space-y-3">
                  <form onSubmit={handleAddCustomerReview} className="space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="p-2.5 bg-[#F6F6F6] rounded-xl font-semibold outline-none"
                      >
                        <option value={5}>5 ★</option>
                        <option value={4}>4 ★</option>
                        <option value={3}>3 ★</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Write a quick review..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="flex-1 p-2.5 bg-[#F6F6F6] rounded-xl outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-black text-white font-semibold py-2.5 rounded-full khaozi-capsule-shadow"
                    >
                      Post review
                    </button>
                  </form>

                  <div className="space-y-2">
                    {(selectedVendor.reviews || []).map((rev) => (
                      <div key={rev.id} className="p-3 rounded-2xl bg-[#F6F6F6]">
                        <div className="flex items-center justify-between font-semibold">
                          <span>{rev.userName}</span>
                          <span>{rev.rating} ★</span>
                        </div>
                        <p className="text-neutral-600 mt-1">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5-STAR RATINGS & COMMENTS POPUP (PURE MONOCHROME)                    */}
      {/* ==================================================================== */}
      {ratingModalVendor && (() => {
        const displayReviews =
          ratingModalVendor.reviews && ratingModalVendor.reviews.length > 0
            ? ratingModalVendor.reviews
            : [
                {
                  id: 'default_rev_1',
                  title: 'Just what I needed',
                  userName: 'Aarav K.',
                  rating: 5,
                  comment:
                    'Super fresh taste, hygienic cart, and exact live GPS pin on KHAOZI!',
                  createdAt: '2h ago'
                },
                {
                  id: 'default_rev_2',
                  title: 'Must try evening spot',
                  userName: 'Priya S.',
                  rating: 5,
                  comment:
                    'Very clean setup and quick service even during evening rush.',
                  createdAt: '1d ago'
                }
              ];
        const totalRatingsCount = Math.max(5, (ratingModalVendor.reviews || []).length + 4);
        const totalCommentsCount = displayReviews.length;

        return (
          <div
            onClick={() => setRatingModalVendorId(null)}
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md border border-neutral-200/90 shadow-2xl rounded-[32px] p-5 space-y-4 max-h-[84vh] overflow-y-auto no-scrollbar text-xs khaozi-stack-expand"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold tracking-tight text-black">
                  Ratings &amp; Reviews &rsaquo;
                </h3>
                <button
                  type="button"
                  onClick={() => setRatingModalVendorId(null)}
                  className="w-8 h-8 rounded-full bg-[#F6F6F6] hover:bg-neutral-200 flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4 text-black" />
                </button>
              </div>

              {/* Big Score Left + Ratings & Comments Counts Right (Stars Removed) */}
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-5xl font-extrabold tracking-tight text-black leading-none">
                  {Number(ratingModalVendor.rating || 4.9).toFixed(1)}
                </span>

                <div className="text-right space-y-1">
                  <p className="text-xs font-extrabold text-black">
                    {totalRatingsCount} Ratings
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-500">
                    {totalCommentsCount} {totalCommentsCount === 1 ? 'Comment' : 'Comments'}
                  </p>
                </div>
              </div>

              {/* Most Helpful Reviews — Tap Card to Expand Everyone's Comments */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-black">Most Helpful Reviews</p>
                  <button
                    type="button"
                    onClick={() => setShowAllReviewsList((prev) => !prev)}
                    className="text-[11px] font-semibold text-neutral-500 hover:text-black transition-colors"
                  >
                    {showAllReviewsList ? 'Hide all' : `See all (${totalCommentsCount})`}
                  </button>
                </div>

                {/* Clickable Blurred Stall Image Feature Card */}
                <div
                  onClick={() => setShowAllReviewsList((prev) => !prev)}
                  className="relative w-full rounded-2xl overflow-hidden border border-neutral-200/80 min-h-[126px] flex flex-col justify-between p-3.5 cursor-pointer group active:scale-[0.99] transition-transform"
                  title="Tap to view all customer comments"
                >
                  <img
                    src={ratingModalVendor.photoUrl}
                    alt={ratingModalVendor.name}
                    className="absolute inset-0 w-full h-full object-cover blur-[5px] scale-110 group-hover:scale-115 transition-transform duration-500 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-black/60 pointer-events-none" />

                  <div className="relative z-10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-extrabold text-sm text-white tracking-tight drop-shadow-sm">
                        {ratingModalVendor.name}
                      </p>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold">
                        {showAllReviewsList ? 'Showing all' : 'Tap for all comments'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-white/85">
                      <span className="font-bold text-white tracking-tight">
                        {'★'.repeat(displayReviews[0]?.rating || 5)}
                      </span>
                      <span>·</span>
                      <span>
                        {displayReviews[0]?.createdAt || 'Today'} · {displayReviews[0]?.userName}
                      </span>
                    </div>
                    <p className="text-white/95 leading-relaxed line-clamp-2 pt-0.5">
                      {displayReviews[0]?.comment}
                    </p>
                  </div>
                </div>

                {/* Expanded All People's Comments List */}
                {showAllReviewsList && (
                  <div className="space-y-2 pt-1 max-h-48 overflow-y-auto no-scrollbar">
                    {displayReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3 rounded-2xl bg-[#F6F6F6] border border-neutral-200/70 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-black">{rev.userName}</span>
                          <span className="font-extrabold text-black text-[11px]">
                            {'★'.repeat(rev.rating || 5)}
                          </span>
                        </div>
                        {rev.title && (
                          <p className="font-semibold text-[11px] text-black">{rev.title}</p>
                        )}
                        <p className="text-neutral-600 leading-relaxed">{rev.comment}</p>
                        <p className="text-[10px] text-neutral-400">{rev.createdAt || 'Recently'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tap to Rate — 5 Pure Black Outline/Filled Stars (Zero Numbers, Zero Blue) */}
              <div className="pt-1 text-center space-y-2">
                <p className="text-xs font-bold text-black">Tap to Rate</p>
                <div className="flex items-center justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = star <= popupReviewRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setPopupReviewRating(star);
                          setShowWriteReviewForm(true);
                        }}
                        className="p-1 transition-transform duration-200 active:scale-75 hover:scale-110"
                        aria-label={`Rate ${star} stars`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={`w-7 h-7 transition-colors duration-200 ${
                            isFilled
                              ? 'fill-black text-black'
                              : 'fill-transparent text-black stroke-[1.8]'
                          }`}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Expandable Monochrome Review Form */}
              {showWriteReviewForm && (
                <form
                  onSubmit={handleAddPopupReview}
                  className="p-3.5 rounded-2xl bg-[#F6F6F6] space-y-2.5"
                >
                  <input
                    type="text"
                    placeholder="Headline (e.g. Best taste in Jaipur)"
                    value={popupReviewTitle}
                    onChange={(e) => setPopupReviewTitle(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl outline-none font-medium text-black border border-neutral-200"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Share your experience..."
                    value={popupReviewComment}
                    onChange={(e) => setPopupReviewComment(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl outline-none text-black border border-neutral-200"
                  />
                  <button
                    type="submit"
                    className="w-full bg-black text-white font-semibold py-2.5 rounded-full khaozi-capsule-shadow active:scale-95 transition-transform"
                  >
                    Submit Review
                  </button>
                </form>
              )}

              {/* Bottom Single Pure Monochrome Capsule Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowWriteReviewForm((prev) => !prev)}
                  className="w-full bg-black hover:bg-neutral-800 text-white font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 khaozi-capsule-shadow transition-all active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span>Write a Review</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* UBER-CLEAN AUTH & ROLE MODAL                                         */}
      {/* ==================================================================== */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">
                {session
                  ? session.contact
                  : roleModalView === 'customer_login'
                  ? 'Sign in'
                  : 'Shopkeeper sign in'}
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

                <button
                  onClick={() => {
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
                            OTP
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
                          Login to Shopkeeper Console
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubMode('register')}
                          className="w-full text-center text-neutral-500 hover:text-black font-semibold pt-1"
                        >
                          New street cart? Register here
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleRegisterStall} className="space-y-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Stall / Cart Name"
                          value={regForm.name}
                          onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                          className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Owner Name"
                          value={regForm.ownerName}
                          onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                          className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Landmark / Chowk"
                          value={regForm.landmark}
                          onChange={(e) => setRegForm({ ...regForm, landmark: e.target.value })}
                          className="w-full p-3 bg-[#F6F6F6] rounded-xl outline-none"
                        />
                        <div className="flex gap-2">
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            placeholder="10-digit mobile"
                            value={regForm.phone}
                            onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                            className="flex-1 p-3 bg-[#F6F6F6] rounded-xl outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSendRegisterOtp}
                            className="bg-black text-white font-semibold px-4 rounded-full"
                          >
                            OTP
                          </button>
                        </div>
                        {regOtpSent && (
                          <input
                            type="text"
                            maxLength={4}
                            required
                            placeholder={`OTP (${regOtpSent})`}
                            value={regOtpInput}
                            onChange={(e) => setRegOtpInput(e.target.value)}
                            className="w-full p-3 bg-[#F6F6F6] border border-black rounded-xl font-bold text-center outline-none"
                          />
                        )}
                        <button
                          type="submit"
                          className="w-full bg-black text-white font-semibold py-3 rounded-full khaozi-capsule-shadow"
                        >
                          Register & Go Live
                        </button>
                        <button
                          type="button"
                          onClick={() => setVendorSubMode('login')}
                          className="w-full text-center text-neutral-500 hover:text-black font-semibold"
                        >
                          Already registered? Login
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* Single-time Role Toggle below Login: As a Customer | As a Shopkeeper */}
                <div className="pt-2 border-t border-neutral-100">
                  <div className="relative grid grid-cols-2 bg-white border border-neutral-200/90 rounded-full p-1 khaozi-capsule-shadow text-xs font-semibold">
                    <div
                      className="khaozi-spring-pill absolute top-1 bottom-1 left-1 rounded-full bg-black pointer-events-none"
                      style={{
                        width: 'calc((100% - 8px) / 2)',
                        transform: `translateX(${roleModalView === 'customer_login' ? 0 : 100}%)`
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setRoleModalView('customer_login')}
                      className={`relative z-10 py-2 rounded-full transition-colors duration-300 ${
                        roleModalView === 'customer_login' ? 'text-white' : 'text-neutral-400 hover:text-black'
                      }`}
                    >
                      As a Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleModalView('vendor_login');
                        setVendorSubMode('login');
                      }}
                      className={`relative z-10 py-2 rounded-full transition-colors duration-300 ${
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

      {/* ==================================================================== */}
      {/* REPORT MODAL                                                         */}
      {/* ==================================================================== */}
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
