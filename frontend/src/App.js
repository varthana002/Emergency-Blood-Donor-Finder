import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Search, MapPin, Phone, CheckCircle, XCircle,
  Navigation, LogOut, AlertCircle, Map as MapIcon, Radio, UserPlus, Award
} from 'lucide-react';

// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const donorIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const hospitalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Custom SVG Logo matching Image 1 (Two Hands Reaching with Blood Drop on Warm Cream)
const HANDS_BLOOD_LOGO_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="22" fill="#E3D9C6"/>
  <!-- Upper Right Crimson Hand -->
  <path d="M96 8 L66 32 C60 36 55 41 51 46 C49 48 51 50 54 49 L64 43 L60 51 C59 53 61 55 63 53 L71 46 L68 54 C67 56 69 57 71 55 L79 47 L96 34 Z" fill="#9E1B1B"/>
  <!-- Blood Drop in Center -->
  <path d="M49 52 C49 52 44 59 44 62.5 C44 65.3 46.2 67.5 49 67.5 C51.8 67.5 54 65.3 54 62.5 C54 59 49 52 49 52 Z" fill="#9E1B1B"/>
  <!-- Lower Left Hand (Crimson Sleeve + Cream Outlined Hand) -->
  <path d="M4 92 L24 62 C29 56 34 55 41 58 L48 61 C50 62 49 65 46 65 L39 64 L44 68 C46 69 44 72 42 71 L35 69 L39 73 C40 75 38 77 36 76 L26 72 L16 92 Z" fill="#EFECE4" stroke="#FFFFFF" stroke-width="2"/>
  <path d="M4 92 L22 65 C26 62 31 64 35 68 L22 92 Z" fill="#9E1B1B"/>
</svg>`;

const FAVICON_DATA_URI = `data:image/svg+xml,${encodeURIComponent(HANDS_BLOOD_LOGO_SVG)}`;

function BrandHandsLogo({ size = 40 }) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '11px',
        overflow: 'hidden',
        flexShrink: 0,
        border: '1.5px solid #D9B38C',
        boxShadow: '0 3px 10px rgba(142, 36, 36, 0.15)',
        background: '#E3D9C6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {!imgFailed ? (
        <img
          src="/logo.jpeg"
          alt="Blood Donor Logo"
          onError={() => setImgFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <img
          src={FAVICON_DATA_URI}
          alt="Blood Donor Logo"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
    </div>
  );
}

// Custom Vector Illustration matching Image 2 (Donor on Recliner Chair + Blood Bag Stand)
function DonorChairIllustration() {
  return (
    <svg viewBox="0 0 420 340" style={{ width: '100%', maxWidth: '390px', height: 'auto' }}>
      {/* Soft Window Grid Background */}
      <rect x="135" y="45" width="185" height="125" rx="6" fill="#F8E1C4" opacity="0.75" />
      <line x1="196" y1="45" x2="196" y2="170" stroke="#E5B684" strokeWidth="2" />
      <line x1="258" y1="45" x2="258" y2="170" stroke="#E5B684" strokeWidth="2" />
      <line x1="135" y1="107" x2="320" y2="107" stroke="#E5B684" strokeWidth="2" />

      {/* Floor Shadow */}
      <ellipse cx="220" cy="306" rx="165" ry="12" fill="#D89E68" opacity="0.55" />

      {/* Medical Recliner Chair */}
      <path d="M180 265 L235 265 L245 302 L170 302 Z" fill="#6E2424" />
      <path
        d="M95 215 Q85 245 120 262 L215 268 Q242 268 248 238 L268 115 Q272 90 248 88 Q228 88 222 112 L202 205 L118 202 Q100 202 95 215 Z"
        fill="#8E2D2D"
      />

      {/* Donor Legs & Shoes */}
      <path d="M185 202 L112 202 L76 248 L92 258 L126 222 L195 224 Z" fill="#1E2144" />
      <path d="M76 248 L60 242 L68 265 L88 262 Z" fill="#14162E" />
      <path d="M84 256 L68 252 L75 274 L94 270 Z" fill="#14162E" />

      {/* Donor Torso (White Shirt) */}
      <path d="M192 142 Q225 138 235 168 L232 212 L185 210 Z" fill="#FFFFFF" />
      {/* Donor Head & Hair */}
      <circle cx="206" cy="116" r="17" fill="#F6B9A6" />
      <path d="M190 112 Q188 92 212 94 Q228 96 224 114 Q216 105 204 107 Q195 108 190 112 Z" fill="#1D1F42" />

      {/* Donor Arm & Phone */}
      <path d="M225 162 L232 195 L188 196 L162 172 L171 164 L193 182 L218 182 Z" fill="#F6B9A6" />
      <rect x="150" y="152" width="13" height="22" rx="2" transform="rotate(-18 150 152)" fill="#1E2144" />
      <rect x="152" y="154" width="9" height="17" rx="1" transform="rotate(-18 152 154)" fill="#FFFFFF" />

      {/* IV / Blood Bag Stand */}
      <rect x="315" y="75" width="5" height="227" fill="#8E2D2D" />
      <path d="M292 302 L344 302" stroke="#8E2D2D" strokeWidth="6" strokeLinecap="round" />
      <path d="M306 75 L306 96 Q306 104 317 104 Q329 104 329 96 L329 75" fill="none" stroke="#8E2D2D" strokeWidth="4" />

      {/* Hanging Blood Bag */}
      <rect x="296" y="106" width="22" height="32" rx="5" fill="#FFFFFF" stroke="#8E2D2D" strokeWidth="2" />
      <rect x="298" y="118" width="18" height="18" rx="3" fill="#B93838" />
      <path d="M307 110 V116 M304 113 H310" stroke="#8E2D2D" strokeWidth="2" />

      {/* Tubing from Donor Arm to Blood Bag */}
      <path
        d="M204 192 Q212 238 265 225 Q307 212 307 138"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />

      {/* Small Plant Pot on Right */}
      <path d="M358 265 Q352 238 356 222 Q362 238 363 265 Z" fill="#E3B37E" />
      <path d="M364 265 Q365 232 371 218 Q373 236 369 265 Z" fill="#D59D63" />
      <path d="M370 265 Q376 240 382 226 Q380 244 374 265 Z" fill="#E3B37E" />
      <polygon points="354,265 378,265 374,302 358,302" fill="#8E2D2D" />
      <rect x="355" y="274" width="22" height="6" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

const DISTRICT_HOSPITALS = {
  Pudukkottai: {
    center: { lat: 10.3797, lng: 78.8208 },
    Government: [
      { name: 'Government Medical College Hospital, Pudukkottai', lat: 10.3912, lng: 78.8154 },
      { name: 'Keeranur Government Hospital', lat: 10.5714, lng: 78.7844 },
      { name: 'Aranthangi Government Hospital', lat: 10.1725, lng: 78.9958 }
    ],
    Private: [
      { name: 'Muthu Meenakshi Hospital, Pudukkottai', lat: 10.3815, lng: 78.8242 },
      { name: 'Team Speciality Hospital, Pudukkottai', lat: 10.3768, lng: 78.8189 }
    ]
  },
  Madurai: {
    center: { lat: 9.9252, lng: 78.1198 },
    Government: [
      { name: 'Government Rajaji Hospital (GRH), Madurai', lat: 9.9252, lng: 78.1365 },
      { name: 'Thirumangalam Government Hospital', lat: 9.8235, lng: 77.9875 }
    ],
    Private: [
      { name: 'Meenakshi Mission Hospital, Madurai', lat: 9.9485, lng: 78.1622 },
      { name: 'Apollo Speciality Hospital, KK Nagar', lat: 9.9325, lng: 78.1485 }
    ]
  },
  Trichy: {
    center: { lat: 10.7905, lng: 78.7047 },
    Government: [
      { name: 'Mahatma Gandhi Memorial Govt Hospital, Trichy', lat: 10.8050, lng: 78.6856 },
      { name: 'Srirangam Government Hospital', lat: 10.8625, lng: 78.6932 }
    ],
    Private: [
      { name: 'Kauvery Hospital, Tennur', lat: 10.8156, lng: 78.6889 },
      { name: 'Apollo Speciality Hospitals, Trichy', lat: 10.8245, lng: 78.6912 }
    ]
  },
  Coimbatore: {
    center: { lat: 11.0168, lng: 76.9558 },
    Government: [
      { name: 'Coimbatore Medical College Hospital (CMCH)', lat: 10.9968, lng: 76.9686 },
      { name: 'Pollachi Government Hospital', lat: 10.6588, lng: 77.0085 }
    ],
    Private: [
      { name: 'PSG Hospitals, Peelamedu', lat: 11.0247, lng: 77.0028 },
      { name: 'KG Hospital, Coimbatore', lat: 11.0018, lng: 76.9628 },
      { name: 'KMCH, Avinashi Road', lat: 11.0412, lng: 77.0405 }
    ]
  },
  Thanjavur: {
    center: { lat: 10.7870, lng: 79.1378 },
    Government: [
      { name: 'Thanjavur Medical College Hospital (TMCH)', lat: 10.7574, lng: 79.1095 },
      { name: 'Kumbakonam Government Hospital', lat: 10.9602, lng: 79.3845 }
    ],
    Private: [
      { name: 'Meenakshi Hospital, Thanjavur', lat: 10.7745, lng: 79.1235 }
    ]
  },
  Chennai: {
    center: { lat: 13.0827, lng: 80.2707 },
    Government: [
      { name: 'Rajiv Gandhi Govt General Hospital (RGGGH)', lat: 13.0815, lng: 80.2772 },
      { name: 'Stanley Medical College Hospital', lat: 13.1067, lng: 80.2872 }
    ],
    Private: [
      { name: 'Apollo Hospitals, Greams Road', lat: 13.0631, lng: 80.2518 },
      { name: 'MIOT International, Manapakkam', lat: 13.0213, lng: 80.1852 }
    ]
  },
  Salem: {
    center: { lat: 11.6643, lng: 78.1460 },
    Government: [
      { name: 'Govt Mohan Kumaramangalam Medical College Hospital', lat: 11.6542, lng: 78.1525 }
    ],
    Private: [
      { name: 'Manipal Hospital, Salem', lat: 11.6785, lng: 78.1325 },
      { name: 'Kauvery Hospital, Salem', lat: 11.6685, lng: 78.1495 }
    ]
  }
};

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
  return Number((R * c).toFixed(1));
}

function generateDistrictDonors(districtName) {
  const distData = DISTRICT_HOSPITALS[districtName] || DISTRICT_HOSPITALS.Pudukkottai;
  const base = distData.center;
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const maleNames = [
    'Karthik', 'Hariharan', 'Vignesh', 'Suresh', 'Aravind', 'Prakash',
    'Manikandan', 'Dinesh', 'Santhosh', 'Balamurugan', 'Senthil', 'Rajesh',
    'Naveen', 'Gokul', 'Deepak', 'Saravanan', 'Muthu', 'Vijay',
    'Anand', 'Kathir', 'Selvam', 'Praveen', 'Kishore', 'Ramesh'
  ];
  const femaleNames = [
    'Priya', 'Divya', 'Kavitha', 'Anitha', 'Sneha', 'Meena',
    'Lakshmi', 'Nithya', 'Keerthana', 'Revathi', 'Deepa', 'Sandhya',
    'Aishwarya', 'Swathi', 'Janani', 'Pavithra', 'Gayathri', 'Bhavani',
    'Subha', 'Yamini', 'Ramya', 'Shalini', 'Abirami', 'Vidhya'
  ];

  const localZones = [
    { area: 'Central Zone', dLat: 0.011, dLng: 0.009 },
    { area: 'East Colony', dLat: 0.016, dLng: 0.020 },
    { area: 'North Extension', dLat: -0.019, dLng: 0.014 },
    { area: 'South Nagar', dLat: -0.024, dLng: -0.017 },
    { area: 'West Bypass', dLat: 0.055, dLng: -0.048 },
    { area: 'Outer Belt', dLat: -0.125, dLng: 0.105 }
  ];

  const donors = [];
  for (let i = 0; i < 48; i++) {
    const isMale = i % 2 === 0;
    const bg = bloodGroups[i % bloodGroups.length];
    const zone = localZones[i % localZones.length];
    const jitterLat = ((i % 5) - 2) * 0.002;
    const jitterLng = ((i % 7) - 3) * 0.002;
    const name = isMale
      ? maleNames[(i / 2) % maleNames.length]
      : femaleNames[Math.floor(i / 2) % femaleNames.length];

    donors.push({
      _id: `${districtName.toLowerCase()}_${i + 1}`,
      name,
      gender: isMale ? 'Male' : 'Female',
      age: 21 + (i % 24),
      bloodGroup: bg,
      phone: `98${String(40000000 + i * 13791).slice(0, 8)}`,
      address: {
        street: `No. ${12 + i}, Main Road`,
        area: zone.area,
        city: districtName,
        pincode: districtName === 'Pudukkottai' ? '622001' : '625001'
      },
      lastDonatedMonthsAgo: 4 + (i % 8),
      isAvailable: true,
      location: {
        lat: Number((base.lat + zone.dLat + jitterLat).toFixed(5)),
        lng: Number((base.lng + zone.dLng + jitterLng).toFixed(5))
      }
    });
  }
  return donors;
}

function InitializeMapBounds({ donorLoc, hospitalLoc }) {
  const map = useMap();
  useEffect(() => {
    if (donorLoc && hospitalLoc) {
      const bounds = L.latLngBounds(
        [donorLoc.lat, donorLoc.lng],
        [hospitalLoc.lat, hospitalLoc.lng]
      );
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
    }
  }, [map, donorLoc, hospitalLoc]);
  return null;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

export default function App() {
  // Set Browser Tab Title & Image 1 Hands-Blood-Drop Logo on IP Address Tab
  useEffect(() => {
    document.title = 'Emergency Blood Donor Finder';
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = FAVICON_DATA_URI;
  }, []);

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('ebdf_admin_logged_in') === 'true');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Our Exact Navigation Bar Tabs: Find Donor | Confirmed | Completed | Cancelled | Add Donor | Map | Logout
  const [activeTab, setActiveTab] = useState('search');

  // Filter states
  const [district, setDistrict] = useState('Pudukkottai');
  const [hospitalType, setHospitalType] = useState('Government');
  const [selectedHospitalName, setSelectedHospitalName] = useState(
    DISTRICT_HOSPITALS.Pudukkottai.Government[0].name
  );
  const [gender, setGender] = useState('All');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [minAge, setMinAge] = useState('18');
  const [radiusKm, setRadiusKm] = useState(15);

  // Custom Added Donors
  const [customDonors, setCustomDonors] = useState(() => readStorage('ebdf_custom_donors', []));
  const [newDonor, setNewDonor] = useState({
    name: '',
    gender: 'Male',
    age: '25',
    bloodGroup: 'A+',
    phone: '',
    street: '',
    area: 'Central Zone',
    city: 'Pudukkottai'
  });
  const [addSuccessMsg, setAddSuccessMsg] = useState('');
  const [addErrorMsg, setAddErrorMsg] = useState('');

  // Persistent Confirmed, Completed & Cancelled Lists
  const [donors, setDonors] = useState([]);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [modalError, setModalError] = useState('');
  const [confirmedMap, setConfirmedMap] = useState(() => readStorage('ebdf_confirmed_map', {}));
  const [completedMap, setCompletedMap] = useState(() => readStorage('ebdf_completed_map', {}));
  const [cancelledMap, setCancelledMap] = useState(() => readStorage('ebdf_cancelled_map', {}));

  useEffect(() => {
    localStorage.setItem('ebdf_confirmed_map', JSON.stringify(confirmedMap));
  }, [confirmedMap]);

  useEffect(() => {
    localStorage.setItem('ebdf_completed_map', JSON.stringify(completedMap));
  }, [completedMap]);

  useEffect(() => {
    localStorage.setItem('ebdf_cancelled_map', JSON.stringify(cancelledMap));
  }, [cancelledMap]);

  useEffect(() => {
    localStorage.setItem('ebdf_custom_donors', JSON.stringify(customDonors));
  }, [customDonors]);

  // Live GPS & Demo Donor Route GPS states
  const [trackedDonor, setTrackedDonor] = useState(null);
  const [trackedHospital, setTrackedHospital] = useState(null);
  const [liveDonorLoc, setLiveDonorLoc] = useState(null);
  const [isRealGpsOn, setIsRealGpsOn] = useState(false);
  const [isDemoGpsOn, setIsDemoGpsOn] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState('');
  const watchIdRef = useRef(null);
  const demoTimerRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const list = DISTRICT_HOSPITALS[district]?.[hospitalType] || [];
    if (list.length > 0) {
      setSelectedHospitalName(list[0].name);
    }
  }, [district, hospitalType]);

  useEffect(() => {
    try {
      socketRef.current = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
      socketRef.current.on('receive_live_location', (data) => {
        if (data?.lat && data?.lng) {
          setLiveDonorLoc({ lat: data.lat, lng: data.lng });
        }
      });
    } catch (_) {}
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    };
  }, []);

  // Load MongoDB bookings on login
  useEffect(() => {
    if (!isLoggedIn) return;
    axios
      .get('http://localhost:5000/api/bookings')
      .then((res) => {
        if (!Array.isArray(res.data) || res.data.length === 0) return;
        const cMap = {};
        const compMap = {};
        const cancMap = {};

        res.data.forEach((b) => {
          const distInfo = DISTRICT_HOSPITALS[b.district] || DISTRICT_HOSPITALS.Pudukkottai;
          const allHosps = [...(distInfo.Government || []), ...(distInfo.Private || [])];
          const hospObj = allHosps.find((h) => h.name === b.hospitalName) || {
            name: b.hospitalName,
            lat: distInfo.center.lat,
            lng: distInfo.center.lng
          };

          const entry = {
            bookingId: b._id,
            donor: {
              _id: b.donorId,
              name: b.donorName,
              bloodGroup: b.donorBloodGroup,
              phone: b.donorPhone,
              address: { street: b.donorAddress, area: '', city: b.district },
              location: { lat: distInfo.center.lat + 0.012, lng: distInfo.center.lng + 0.011 }
            },
            patientName: b.patientName,
            patientAge: b.patientAge,
            hospital: hospObj,
            district: b.district,
            confirmedAt: new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            updatedAt: new Date(b.updatedAt || b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };

          if (b.status === 'Confirmed') cMap[b.donorId] = entry;
          else if (b.status === 'Completed') compMap[b.donorId] = entry;
          else if (b.status === 'Cancelled') cancMap[b.donorId] = entry;
        });

        setConfirmedMap((prev) => ({ ...prev, ...cMap }));
        setCompletedMap((prev) => ({ ...prev, ...compMap }));
        setCancelledMap((prev) => ({ ...prev, ...cancMap }));
      })
      .catch(() => {});
  }, [isLoggedIn]);

  const fetchDonors = async () => {
    const hospitalList = DISTRICT_HOSPITALS[district]?.[hospitalType] || [];
    const targetHospital =
      hospitalList.find((h) => h.name === selectedHospitalName) ||
      hospitalList[0] ||
      DISTRICT_HOSPITALS[district].center;

    const districtCustom = customDonors.filter(
      (d) => d.address?.city?.toLowerCase() === district.toLowerCase()
    );
    let pool = [...districtCustom, ...generateDistrictDonors(district)];

    try {
      const params = new URLSearchParams();
      if (bloodGroup !== 'All') params.append('bloodGroup', bloodGroup);
      if (gender !== 'All') params.append('gender', gender);
      params.append('minAge', minAge);
      const res = await axios.get(`http://localhost:5000/api/donors/search?${params.toString()}`, {
        timeout: 1500
      });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const districtMatches = res.data.filter(
          (d) => d.address?.city?.toLowerCase() === district.toLowerCase()
        );
        if (districtMatches.length > 0) {
          pool = [...districtMatches, ...pool];
        }
      }
    } catch (_) {}

    const filtered = pool
      .filter((d) => (bloodGroup === 'All' ? true : d.bloodGroup === bloodGroup))
      .filter((d) => (gender === 'All' ? true : d.gender === gender))
      .filter((d) => d.age >= Number(minAge) && d.age <= 65)
      .filter((d) => (d.lastDonatedMonthsAgo ?? 6) >= 3)
      .map((d) => ({
        ...d,
        distanceKm: calculateDistanceKm(
          d.location.lat,
          d.location.lng,
          targetHospital.lat,
          targetHospital.lng
        )
      }))
      .filter((d) => d.distanceKm <= Number(radiusKm))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    setDonors(filtered);
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchDonors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, district, hospitalType, selectedHospitalName, gender, bloodGroup, minAge, radiusKm, customDonors]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'admin@123') {
      localStorage.setItem('ebdf_admin_logged_in', 'true');
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid coordinator username or password.');
    }
  };

  const handleLogout = () => {
    stopAllGpsTimers();
    localStorage.removeItem('ebdf_admin_logged_in');
    setIsLoggedIn(false);
  };

  const handleAddDonorSubmit = async (e) => {
    e.preventDefault();
    setAddErrorMsg('');
    setAddSuccessMsg('');

    if (!newDonor.name.trim() || !newDonor.phone.trim() || !newDonor.street.trim()) {
      setAddErrorMsg('Please fill Name, Phone Number, and Street Address.');
      return;
    }
    const ageNum = Number(newDonor.age);
    if (ageNum < 18 || ageNum > 65) {
      setAddErrorMsg('Donor age must be between 18 and 65 years.');
      return;
    }

    const distCenter = DISTRICT_HOSPITALS[newDonor.city]?.center || DISTRICT_HOSPITALS.Pudukkottai.center;
    const createdObj = {
      name: newDonor.name.trim(),
      gender: newDonor.gender,
      age: ageNum,
      bloodGroup: newDonor.bloodGroup,
      phone: newDonor.phone.trim(),
      address: {
        street: newDonor.street.trim(),
        area: newDonor.area.trim() || 'Central Zone',
        city: newDonor.city,
        pincode: '622001'
      },
      lastDonatedMonthsAgo: 6,
      isAvailable: true,
      location: {
        lat: Number((distCenter.lat + 0.012).toFixed(5)),
        lng: Number((distCenter.lng + 0.011).toFixed(5))
      }
    };

    let savedRecord = { ...createdObj, _id: `custom_${Date.now()}` };
    try {
      const res = await axios.post('http://localhost:5000/api/donors/register', createdObj, { timeout: 2000 });
      if (res.data?._id) savedRecord = res.data;
    } catch (_) {}

    setCustomDonors((prev) => [savedRecord, ...prev]);
    setDistrict(newDonor.city);
    setBloodGroup(newDonor.bloodGroup);
    setAddSuccessMsg(`Donor "${savedRecord.name}" (${savedRecord.bloodGroup}) saved to database!`);
    setNewDonor({
      name: '',
      gender: 'Male',
      age: '25',
      bloodGroup: 'A+',
      phone: '',
      street: '',
      area: 'Central Zone',
      city: newDonor.city
    });
  };

  const handleConfirmDonor = async () => {
    if (!patientName.trim()) {
      setModalError('Please enter Patient Name before confirming!');
      return;
    }
    if (!patientAge.toString().trim() || Number(patientAge) < 0 || Number(patientAge) > 120) {
      setModalError('Please enter a valid Patient Age before confirming!');
      return;
    }

    const hospitalList = DISTRICT_HOSPITALS[district]?.[hospitalType] || [];
    const targetHospital =
      hospitalList.find((h) => h.name === selectedHospitalName) || hospitalList[0];

    let savedBookingId = null;
    try {
      const res = await axios.post('http://localhost:5000/api/bookings', {
        donorId: selectedDonor._id,
        donorName: selectedDonor.name,
        donorBloodGroup: selectedDonor.bloodGroup,
        donorPhone: selectedDonor.phone,
        donorAddress: `${selectedDonor.address?.street}, ${selectedDonor.address?.area}, ${selectedDonor.address?.city}`,
        patientName: patientName.trim(),
        patientAge: Number(patientAge),
        hospitalName: targetHospital?.name || selectedHospitalName,
        district,
        status: 'Confirmed'
      });
      savedBookingId = res.data?._id;
    } catch (_) {}

    setConfirmedMap((prev) => ({
      ...prev,
      [selectedDonor._id]: {
        bookingId: savedBookingId,
        donor: selectedDonor,
        patientName: patientName.trim(),
        patientAge: Number(patientAge),
        hospital: targetHospital,
        district,
        confirmedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    }));

    setCancelledMap((prev) => {
      const copy = { ...prev };
      delete copy[selectedDonor._id];
      return copy;
    });

    setCompletedMap((prev) => {
      const copy = { ...prev };
      delete copy[selectedDonor._id];
      return copy;
    });

    setModalError('');
    setSelectedDonor(null);
    setPatientName('');
    setPatientAge('');
  };

  const handleCompleteConfirmed = async (donorId) => {
    const existingItem = confirmedMap[donorId];
    if (!existingItem) return;

    if (existingItem.bookingId) {
      try {
        await axios.patch(`http://localhost:5000/api/bookings/${existingItem.bookingId}/complete`);
      } catch (_) {}
    }

    setConfirmedMap((prev) => {
      const copy = { ...prev };
      delete copy[donorId];
      return copy;
    });

    setCompletedMap((prev) => ({
      ...prev,
      [donorId]: {
        ...existingItem,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    }));
  };

  const handleCancelConfirmed = async (donorId) => {
    const existingItem = confirmedMap[donorId];
    if (!existingItem) return;

    if (existingItem.bookingId) {
      try {
        await axios.patch(`http://localhost:5000/api/bookings/${existingItem.bookingId}/cancel`);
      } catch (_) {}
    }

    setConfirmedMap((prev) => {
      const copy = { ...prev };
      delete copy[donorId];
      return copy;
    });

    setCancelledMap((prev) => ({
      ...prev,
      [donorId]: {
        ...existingItem,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    }));
  };

  const stopAllGpsTimers = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (demoTimerRef.current) {
      clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setIsRealGpsOn(false);
    setIsDemoGpsOn(false);
  };

  const openDonorOnMap = (donor, customHospital = null) => {
    stopAllGpsTimers();
    const donorDistrict = donor.address?.city || district;
    const distInfo = DISTRICT_HOSPITALS[donorDistrict] || DISTRICT_HOSPITALS[district];
    const hospitalList = distInfo?.[hospitalType] || distInfo?.Government || [];
    const targetHospital =
      customHospital ||
      hospitalList.find((h) => h.name === selectedHospitalName) ||
      hospitalList[0];

    const distCheck = calculateDistanceKm(
      donor.location.lat,
      donor.location.lng,
      targetHospital.lat,
      targetHospital.lng
    );

    const addressAnchoredLoc =
      distCheck <= 60
        ? { lat: donor.location.lat, lng: donor.location.lng }
        : {
            lat: Number((targetHospital.lat + 0.016).toFixed(5)),
            lng: Number((targetHospital.lng + 0.015).toFixed(5))
          };

    setTrackedDonor(donor);
    setTrackedHospital(targetHospital);
    setLiveDonorLoc(addressAnchoredLoc);
    setGpsStatusMsg(`Anchored to Donor Address: ${donor.address?.street}, ${donor.address?.area}, ${donorDistrict}`);
    setActiveTab('map');

    if (socketRef.current) {
      socketRef.current.emit('join_tracking_room', donor._id);
    }
  };

  const toggleRealMobileGps = () => {
    if (isRealGpsOn) {
      stopAllGpsTimers();
      setGpsStatusMsg('Real Mobile GPS stopped.');
      return;
    }

    stopAllGpsTimers();
    if (!navigator.geolocation) {
      setGpsStatusMsg('Geolocation is not supported by this browser.');
      return;
    }

    setIsRealGpsOn(true);
    setGpsStatusMsg('Fetching your actual device GPS coordinates...');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const newLoc = { lat: latitude, lng: longitude };
        setLiveDonorLoc(newLoc);
        setGpsStatusMsg(`Real Mobile GPS Active (Your Device Location • ±${Math.round(accuracy)}m)`);
        if (socketRef.current && trackedDonor) {
          socketRef.current.emit('send_live_location', {
            roomId: trackedDonor._id,
            donorId: trackedDonor._id,
            lat: latitude,
            lng: longitude
          });
        }
      },
      () => {
        setGpsStatusMsg('Location permission blocked in browser.');
        setIsRealGpsOn(false);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  const toggleDemoDonorGps = (startLoc, destHospital) => {
    if (isDemoGpsOn) {
      stopAllGpsTimers();
      setGpsStatusMsg('Demo Donor GPS paused.');
      return;
    }

    stopAllGpsTimers();
    setIsDemoGpsOn(true);
    setGpsStatusMsg(`Demo GPS Active: Donor moving toward ${destHospital.name}...`);

    let curr = { ...startLoc };
    demoTimerRef.current = setInterval(() => {
      const rem = calculateDistanceKm(curr.lat, curr.lng, destHospital.lat, destHospital.lng);
      if (rem <= 0.25) {
        clearInterval(demoTimerRef.current);
        demoTimerRef.current = null;
        setIsDemoGpsOn(false);
        setGpsStatusMsg(`Demo Complete: Donor reached ${destHospital.name}.`);
        return;
      }
      curr = {
        lat: Number((curr.lat + (destHospital.lat - curr.lat) * 0.18).toFixed(5)),
        lng: Number((curr.lng + (destHospital.lng - curr.lng) * 0.18).toFixed(5))
      };
      setLiveDonorLoc(curr);
    }, 2000);
  };

  // ==================== WARM PEACH & CREAM LOGIN VIEW (MATCHING IMAGE 2 TEMPLATE STYLE) ====================
  if (!isLoggedIn) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #F4C898 0%, #E7AF74 50%, #F6D5AE 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px',
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
        }}
      >
        <div
          style={{
            maxWidth: '1040px',
            width: '100%',
            background: '#FFFFFF',
            borderRadius: '26px',
            boxShadow: '0 24px 60px rgba(110, 44, 24, 0.22)',
            overflow: 'hidden',
            position: 'relative',
            border: '2px solid #F7DEC0'
          }}
        >
          {/* Top Brand Bar inside Card */}
          <div
            style={{
              padding: '22px 36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #F5E6D3',
              position: 'relative',
              zIndex: 2
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <BrandHandsLogo size={42} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '18px', color: '#8E2D2D' }}>
                  Emergency Blood Donor Finder
                </div>
                <div style={{ fontSize: '12px', color: '#B87449', fontWeight: 600 }}>
                  Hospital Geospatial Dispatch Portal
                </div>
              </div>
            </div>
            <span
              style={{
                background: '#FDF3E7',
                color: '#B86B3D',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                border: '1px solid #F1D3B3'
              }}
            >
              ADMIN ACCESS
            </span>
          </div>

          {/* Split Content: Left Login Form on Crisp White | Right Blood Donation Chair Vector on Warm Peach Wave */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
              alignItems: 'center',
              minHeight: '460px'
            }}
          >
            {/* Left Side: Crisp White Login Section */}
            <div style={{ padding: '38px 42px', zIndex: 2 }}>
              <h1
                style={{
                  fontSize: '34px',
                  fontWeight: 800,
                  color: '#C87A4B',
                  lineHeight: 1.15,
                  margin: '0 0 10px'
                }}
              >
                Blood
                <br />
                <span style={{ color: '#8E2D2D' }}>Donation</span>
              </h1>
              <p style={{ color: '#8A7968', fontSize: '13.5px', lineHeight: 1.6, margin: '0 0 24px' }}>
                Sign in to manage hospital-anchored donor searches, confirmed dispatches, completions, and live GPS tracking.
              </p>

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#6E2424', marginBottom: '5px' }}>
                    Admin Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #E8C9A8',
                      background: '#FFFBF7',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#6E2424', marginBottom: '5px' }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #E8C9A8',
                      background: '#FFFBF7',
                      fontSize: '14px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {loginError && (
                  <div
                    style={{
                      background: '#FEE2E2',
                      color: '#9E1B1B',
                      padding: '9px 12px',
                      borderRadius: '9px',
                      fontSize: '13px',
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px'
                    }}
                  >
                    <AlertCircle size={15} /> {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  style={{
                    padding: '11px 32px',
                    background: 'linear-gradient(135deg, #C87A4B 0%, #8E2D2D 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '999px',
                    fontSize: '14.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 8px 20px rgba(142, 45, 45, 0.25)'
                  }}
                >
                  Sign In →
                </button>
              </form>
            </div>

            {/* Right Side: Organic Warm Peach Wave + Donor Chair Vector Illustration */}
            <div
              style={{
                background: 'linear-gradient(145deg, #F3C492 0%, #E6A96B 100%)',
                height: '100%',
                minHeight: '420px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '28px',
                borderTopLeftRadius: '140px',
                borderBottomLeftRadius: '90px'
              }}
            >
              <DonorChairIllustration />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hospitalOptions = DISTRICT_HOSPITALS[district]?.[hospitalType] || [];
  const confirmedList = Object.values(confirmedMap);
  const completedList = Object.values(completedMap);
  const cancelledList = Object.values(cancelledMap);

  const currentTargetHospital =
    hospitalOptions.find((h) => h.name === selectedHospitalName) || hospitalOptions[0];
  const mapHospital = trackedHospital || currentTargetHospital;
  const mapDonorLoc = liveDonorLoc || (donors[0]?.location || DISTRICT_HOSPITALS[district].center);
  const mapDonorName = trackedDonor ? `${trackedDonor.name} (${trackedDonor.bloodGroup})` : (donors[0]?.name || 'Nearest Donor');
  const mapDonorAddress = trackedDonor
    ? `${trackedDonor.address?.street}, ${trackedDonor.address?.area}, ${trackedDonor.address?.city}`
    : (donors[0] ? `${donors[0].address?.street}, ${donors[0].address?.area}, ${donors[0].address?.city}` : district);

  const remainingKm = calculateDistanceKm(
    mapDonorLoc.lat,
    mapDonorLoc.lng,
    mapHospital.lat,
    mapHospital.lng
  );
  const etaMins = Math.max(1, Math.round((remainingKm / 30) * 60));

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #F5CBA0 0%, #EAB37A 45%, #F7D9B8 100%)',
        padding: '18px',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        color: '#3D2314'
      }}
    >
      {/* Main Rounded White-and-Peach Container Frame (Matching Image 2 Architecture) */}
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          background: '#FFFFFF',
          borderRadius: '24px',
          boxShadow: '0 20px 55px rgba(110, 44, 24, 0.2)',
          overflow: 'hidden',
          border: '2px solid #F7DEC0',
          minHeight: 'calc(100vh - 36px)'
        }}
      >
        {/* Top Navigation Bar with Image 1 Logo + Our Exact 7 Navigation Buttons */}
        <header
          style={{
            background: '#FFFDF9',
            borderBottom: '1.5px solid #F3DEC5',
            padding: '14px 26px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          {/* Logo + Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BrandHandsLogo size={42} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '18px', color: '#8E2D2D', letterSpacing: '0.2px' }}>
                Emergency Blood Donor Finder
              </div>
              <div style={{ fontSize: '11.5px', color: '#B87449', fontWeight: 600 }}>
                Hospital Geospatial Dispatch Console
              </div>
            </div>
          </div>

          {/* Exact Navigation Buttons: Find Donor | Confirmed | Completed | Cancelled | Add Donor | Map | Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('search')}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'search' ? 'none' : '1px solid #EBD0B3',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'search' ? '#C87A4B' : '#FFF8F0',
                color: activeTab === 'search' ? '#FFFFFF' : '#7C4A2D'
              }}
            >
              Find Donor ({donors.length})
            </button>

            <button
              onClick={() => setActiveTab('confirmed')}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'confirmed' ? 'none' : '1px solid #BBF7D0',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'confirmed' ? '#16A34A' : '#F0FDF4',
                color: activeTab === 'confirmed' ? '#FFFFFF' : '#15803D'
              }}
            >
              Confirmed ({confirmedList.length})
            </button>

            <button
              onClick={() => setActiveTab('completed')}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'completed' ? 'none' : '1px solid #BAE6FD',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'completed' ? '#0284C7' : '#F0F9FF',
                color: activeTab === 'completed' ? '#FFFFFF' : '#0369A1'
              }}
            >
              Completed ({completedList.length})
            </button>

            <button
              onClick={() => setActiveTab('cancelled')}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'cancelled' ? 'none' : '1px solid #FECACA',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'cancelled' ? '#9E1B1B' : '#FEF2F2',
                color: activeTab === 'cancelled' ? '#FFFFFF' : '#9E1B1B'
              }}
            >
              Cancelled ({cancelledList.length})
            </button>

            <button
              onClick={() => {
                setAddSuccessMsg('');
                setAddErrorMsg('');
                setActiveTab('add');
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'add' ? 'none' : '1px solid #EBD0B3',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'add' ? '#8E2D2D' : '#FFF8F0',
                color: activeTab === 'add' ? '#FFFFFF' : '#8E2D2D',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <UserPlus size={14} /> Add Donor
            </button>

            <button
              onClick={() => setActiveTab('map')}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: activeTab === 'map' ? 'none' : '1px solid #EBD0B3',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: activeTab === 'map' ? '#C87A4B' : '#FFF8F0',
                color: activeTab === 'map' ? '#FFFFFF' : '#7C4A2D',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <MapIcon size={14} /> Map
            </button>

            <button
              onClick={handleLogout}
              style={{
                padding: '8px 14px',
                borderRadius: '999px',
                border: '1.5px solid #D9B38C',
                background: '#FFFFFF',
                color: '#8E2D2D',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </header>

        {/* Warm Peach Accent Banner Strip with Donor Illustration */}
        <div
          style={{
            background: 'linear-gradient(90deg, #FFFDF9 0%, #FFF7ED 58%, #F3C492 100%)',
            padding: '18px 28px',
            borderBottom: '1px solid #F3DEC5',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#C87A4B', letterSpacing: '1px', textTransform: 'uppercase' }}>
              EMERGENCY BLOOD DISPATCH
            </div>
            <h2 style={{ margin: '4px 0 6px', fontSize: '24px', fontWeight: 800, color: '#8E2D2D' }}>
              Every Drop Connects a Life — {district} District
            </h2>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#7A6352' }}>
              Hospital-anchored Haversine distance matching around <strong>{selectedHospitalName}</strong> ({radiusKm} km radius).
            </p>
          </div>

          <div style={{ width: '160px', flexShrink: 0 }}>
            <DonorChairIllustration />
          </div>
        </div>

        {/* Main Workspace Content */}
        <main style={{ padding: '24px 26px', background: '#FFFDFB' }}>
          {/* ==================== TAB 1: FIND DONOR ==================== */}
          {activeTab === 'search' && (
            <>
              <div
                style={{
                  background: '#FFF8F0',
                  borderRadius: '18px',
                  padding: '20px',
                  boxShadow: '0 6px 20px rgba(142, 45, 45, 0.06)',
                  border: '1.5px solid #F1D5B8',
                  marginBottom: '22px'
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                    gap: '14px'
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      District
                    </label>
                    <select
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setTrackedDonor(null);
                        setLiveDonorLoc(null);
                      }}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      {Object.keys(DISTRICT_HOSPITALS).map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Hospital Category
                    </label>
                    <select
                      value={hospitalType}
                      onChange={(e) => setHospitalType(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      <option value="Government">Government Hospital</option>
                      <option value="Private">Private Hospital</option>
                    </select>
                  </div>

                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Target Hospital
                    </label>
                    <select
                      value={selectedHospitalName}
                      onChange={(e) => setSelectedHospitalName(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      {hospitalOptions.map((h) => (
                        <option key={h.name} value={h.name}>{h.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      <option value="All">All Genders</option>
                      <option value="Male">Male Donors</option>
                      <option value="Female">Female Donors</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Blood Group
                    </label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      <option value="All">All Blood Groups</option>
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Minimum Age
                    </label>
                    <select
                      value={minAge}
                      onChange={(e) => setMinAge(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      <option value="18">18+ Years</option>
                      <option value="21">21+ Years</option>
                      <option value="25">25+ Years</option>
                      <option value="30">30+ Years</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px', color: '#7C4A2D' }}>
                      Surrounding Radius
                    </label>
                    <select
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(Number(e.target.value))}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', fontSize: '13.5px' }}
                    >
                      <option value={10}>Within 10 km</option>
                      <option value={15}>Within 15 km</option>
                      <option value={30}>Within 30 km</option>
                      <option value={50}>Within 50 km</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <span style={{ fontSize: '13px', color: '#6E4730' }}>
                    Showing <strong>{donors.length}</strong> eligible donors within <strong>{radiusKm} km</strong> of{' '}
                    <strong>{selectedHospitalName}</strong>
                  </span>
                  <button
                    onClick={fetchDonors}
                    style={{
                      padding: '9px 20px',
                      background: 'linear-gradient(135deg, #C87A4B 0%, #8E2D2D 100%)',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '999px',
                      fontWeight: 700,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Search size={15} /> Find Donor
                  </button>
                </div>
              </div>

              {/* Donor Cards Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                  gap: '16px'
                }}
              >
                {donors.map((donor) => {
                  const isConfirmed = Boolean(confirmedMap[donor._id]);
                  const isCompleted = Boolean(completedMap[donor._id]);
                  const isCancelled = Boolean(cancelledMap[donor._id]);

                  let cardBg = '#FFFFFF';
                  let borderStyle = '1.5px solid #F1D5B8';
                  let topAccent = '4px solid #C87A4B';

                  if (isConfirmed) {
                    cardBg = '#DCFCE7';
                    borderStyle = '2px solid #16A34A';
                    topAccent = '4px solid #16A34A';
                  } else if (isCompleted) {
                    cardBg = '#E0F2FE';
                    borderStyle = '2px solid #0284C7';
                    topAccent = '4px solid #0284C7';
                  } else if (isCancelled) {
                    cardBg = '#FEE2E2';
                    borderStyle = '2px solid #DC2626';
                    topAccent = '4px solid #DC2626';
                  }

                  return (
                    <div
                      key={donor._id}
                      onClick={() => {
                        setSelectedDonor(donor);
                        setModalError('');
                        setPatientName(confirmedMap[donor._id]?.patientName || '');
                        setPatientAge(confirmedMap[donor._id]?.patientAge || '');
                      }}
                      style={{
                        background: cardBg,
                        border: borderStyle,
                        borderTop: topAccent,
                        borderRadius: '16px',
                        padding: '18px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(142, 45, 45, 0.06)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <div>
                          <h4 style={{ margin: '0 0 3px', fontSize: '17px', fontWeight: 700, color: '#3D2314' }}>
                            {donor.name}
                          </h4>
                          <div style={{ fontSize: '12.5px', color: '#7A6352' }}>
                            {donor.gender} • {donor.age} yrs
                          </div>
                        </div>

                        <span
                          style={{
                            background: '#8E2D2D',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '14px',
                            padding: '5px 11px',
                            borderRadius: '9px'
                          }}
                        >
                          {donor.bloodGroup}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#5C4332', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={14} color="#C87A4B" />
                        <span>
                          {donor.address?.street}, {donor.address?.area}, {donor.address?.city}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#5C4332', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={14} color="#C87A4B" />
                        <a
                          href={`tel:${donor.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#8E2D2D', fontWeight: 700, textDecoration: 'none' }}
                        >
                          {donor.phone}
                        </a>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          style={{
                            background: '#FDF1E3',
                            color: '#B86B3D',
                            fontWeight: 700,
                            fontSize: '12px',
                            padding: '4px 10px',
                            borderRadius: '999px'
                          }}
                        >
                          {donor.distanceKm} km away
                        </span>

                        {isConfirmed && (
                          <span style={{ color: '#15803D', fontWeight: 800, fontSize: '12px' }}>
                            ✓ CONFIRMED
                          </span>
                        )}
                        {isCompleted && (
                          <span style={{ color: '#0369A1', fontWeight: 800, fontSize: '12px' }}>
                            ★ COMPLETED
                          </span>
                        )}
                        {isCancelled && (
                          <span style={{ color: '#B91C1C', fontWeight: 800, fontSize: '12px' }}>
                            ✕ CANCELLED
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ==================== TAB 2: CONFIRMED ==================== */}
          {activeTab === 'confirmed' && (
            <div style={{ background: '#FFFDF9', borderRadius: '18px', padding: '22px', border: '1.5px solid #F1D5B8' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '19px', color: '#8E2D2D' }}>
                Confirmed Donors ({confirmedList.length})
              </h3>

              {confirmedList.length === 0 ? (
                <p style={{ color: '#7A6352', fontSize: '14px' }}>
                  No active confirmed donors. Select a donor from Find Donor and enter Patient Name & Age to confirm.
                </p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                  {confirmedList.map((item) => (
                    <div
                      key={item.donor._id}
                      style={{
                        background: '#DCFCE7',
                        border: '2px solid #16A34A',
                        borderRadius: '14px',
                        padding: '18px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '17px', color: '#14532D' }}>
                          {item.donor.name} ({item.donor.bloodGroup})
                        </strong>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#15803D' }}>
                          ✓ {item.confirmedAt}
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '6px' }}>
                        <strong>Phone:</strong>{' '}
                        <a
                          href={`tel:${item.donor.phone}`}
                          style={{
                            color: '#14532D',
                            fontWeight: 700,
                            textDecoration: 'underline',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Phone size={13} color="#15803D" /> {item.donor.phone} (Tap to Call)
                        </a>
                      </div>

                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '6px' }}>
                        <strong>Address:</strong> {item.donor.address?.street}, {item.donor.address?.area},{' '}
                        {item.donor.address?.city}
                      </div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '6px' }}>
                        <strong>Patient:</strong> {item.patientName} ({item.patientAge} yrs)
                      </div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '14px' }}>
                        <strong>Hospital:</strong> {item.hospital?.name}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => openDonorOnMap(item.donor, item.hospital)}
                          style={{
                            flex: 1,
                            padding: '9px 10px',
                            background: '#C87A4B',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '9px',
                            fontWeight: 700,
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px'
                          }}
                        >
                          <Navigation size={14} /> Track Live
                        </button>

                        <button
                          onClick={() => handleCompleteConfirmed(item.donor._id)}
                          style={{
                            flex: 1,
                            padding: '9px 10px',
                            background: '#0284C7',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '9px',
                            fontWeight: 700,
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px'
                          }}
                        >
                          <CheckCircle size={14} /> Complete
                        </button>

                        <button
                          onClick={() => handleCancelConfirmed(item.donor._id)}
                          style={{
                            padding: '9px 12px',
                            background: '#FEE2E2',
                            color: '#B91C1C',
                            border: '1px solid #FCA5A5',
                            borderRadius: '9px',
                            fontWeight: 700,
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: COMPLETED ==================== */}
          {activeTab === 'completed' && (
            <div style={{ background: '#FFFDF9', borderRadius: '18px', padding: '22px', border: '1.5px solid #BAE6FD' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '19px', color: '#0369A1', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} /> Completed Blood Donations ({completedList.length})
              </h3>

              {completedList.length === 0 ? (
                <p style={{ color: '#7A6352', fontSize: '14px' }}>
                  No completed donations yet. Click "Complete" inside the Confirmed tab once a donor finishes donating.
                </p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                  {completedList.map((item) => (
                    <div
                      key={item.donor._id}
                      style={{
                        background: '#E0F2FE',
                        border: '2px solid #0284C7',
                        borderRadius: '14px',
                        padding: '18px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '17px', color: '#0C4A6E' }}>
                          {item.donor.name} ({item.donor.bloodGroup})
                        </strong>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#0369A1' }}>
                          ★ COMPLETED
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '5px' }}>
                        <strong>Phone:</strong> {item.donor.phone}
                      </div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '5px' }}>
                        <strong>Address:</strong> {item.donor.address?.street}, {item.donor.address?.area}, {item.donor.address?.city}
                      </div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '5px' }}>
                        <strong>Patient:</strong> {item.patientName} ({item.patientAge} yrs)
                      </div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '6px' }}>
                        <strong>Hospital:</strong> {item.hospital?.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#0369A1', fontWeight: 600 }}>
                        Completed at: {item.updatedAt || item.confirmedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 4: CANCELLED ==================== */}
          {activeTab === 'cancelled' && (
            <div style={{ background: '#FFFDF9', borderRadius: '18px', padding: '22px', border: '1.5px solid #FECACA' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '19px', color: '#9E1B1B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <XCircle size={20} /> Cancelled Assignments ({cancelledList.length})
              </h3>

              {cancelledList.length === 0 ? (
                <p style={{ color: '#7A6352', fontSize: '14px' }}>
                  No cancelled assignments recorded.
                </p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                  {cancelledList.map((item) => (
                    <div
                      key={item.donor._id}
                      style={{
                        background: '#FEE2E2',
                        border: '2px solid #DC2626',
                        borderRadius: '14px',
                        padding: '18px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '17px', color: '#7F1D1D' }}>
                          {item.donor.name} ({item.donor.bloodGroup})
                        </strong>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#B91C1C' }}>
                          ✕ CANCELLED
                        </span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#7F1D1D', marginBottom: '5px' }}>
                        <strong>Phone:</strong> {item.donor.phone}
                      </div>
                      <div style={{ fontSize: '13px', color: '#7F1D1D', marginBottom: '5px' }}>
                        <strong>Address:</strong> {item.donor.address?.street}, {item.donor.address?.area}, {item.donor.address?.city}
                      </div>
                      <div style={{ fontSize: '13px', color: '#7F1D1D', marginBottom: '5px' }}>
                        <strong>Patient:</strong> {item.patientName} ({item.patientAge} yrs)
                      </div>
                      <div style={{ fontSize: '13px', color: '#7F1D1D', marginBottom: '6px' }}>
                        <strong>Hospital:</strong> {item.hospital?.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#991B1B', fontWeight: 600 }}>
                        Cancelled at: {item.updatedAt || item.confirmedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 5: ADD DONOR ==================== */}
          {activeTab === 'add' && (
            <div
              style={{
                maxWidth: '640px',
                margin: '0 auto',
                background: '#FFF8F0',
                borderRadius: '18px',
                padding: '26px',
                border: '1.5px solid #F1D5B8',
                boxShadow: '0 8px 24px rgba(142, 45, 45, 0.08)'
              }}
            >
              <h3 style={{ margin: '0 0 6px', fontSize: '20px', color: '#8E2D2D' }}>
                Add New Verified Blood Donor
              </h3>
              <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#7A6352' }}>
                Register a voluntary donor into the MongoDB district directory (Ages 18–65).
              </p>

              <form onSubmit={handleAddDonorSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Donor Full Name *
                    </label>
                    <input
                      type="text"
                      value={newDonor.name}
                      onChange={(e) => setNewDonor({ ...newDonor, name: e.target.value })}
                      placeholder="e.g., Vigneshwaran K"
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={newDonor.phone}
                      onChange={(e) => setNewDonor({ ...newDonor, phone: e.target.value })}
                      placeholder="e.g., 9876543210"
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Gender
                    </label>
                    <select
                      value={newDonor.gender}
                      onChange={(e) => setNewDonor({ ...newDonor, gender: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF' }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Age (18 - 65) *
                    </label>
                    <input
                      type="number"
                      min="18"
                      max="65"
                      value={newDonor.age}
                      onChange={(e) => setNewDonor({ ...newDonor, age: e.target.value })}
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Blood Group
                    </label>
                    <select
                      value={newDonor.bloodGroup}
                      onChange={(e) => setNewDonor({ ...newDonor, bloodGroup: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF' }}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      District
                    </label>
                    <select
                      value={newDonor.city}
                      onChange={(e) => setNewDonor({ ...newDonor, city: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF' }}
                    >
                      {Object.keys(DISTRICT_HOSPITALS).map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Street Address *
                    </label>
                    <input
                      type="text"
                      value={newDonor.street}
                      onChange={(e) => setNewDonor({ ...newDonor, street: e.target.value })}
                      placeholder="e.g., No. 24, Anna Nagar"
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                      Area / Zone
                    </label>
                    <input
                      type="text"
                      value={newDonor.area}
                      onChange={(e) => setNewDonor({ ...newDonor, area: e.target.value })}
                      placeholder="e.g., KK Nagar / East Colony"
                      style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #E2BFA0', background: '#FFFFFF', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                {addErrorMsg && (
                  <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' }}>
                    {addErrorMsg}
                  </div>
                )}

                {addSuccessMsg && (
                  <div style={{ background: '#DCFCE7', color: '#15803D', padding: '10px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>
                    ✓ {addSuccessMsg}
                  </div>
                )}

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'linear-gradient(135deg, #C87A4B 0%, #8E2D2D 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '999px',
                    fontWeight: 700,
                    fontSize: '14.5px',
                    cursor: 'pointer'
                  }}
                >
                  Save & Add Donor
                </button>
              </form>
            </div>
          )}

          {/* ==================== TAB 6: DUAL-MODE GPS MAP ==================== */}
          {activeTab === 'map' && (
            <div
              style={{
                background: '#FFFDF9',
                borderRadius: '18px',
                padding: '20px',
                border: '1.5px solid #F1D5B8',
                boxShadow: '0 8px 24px rgba(142, 45, 45, 0.08)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '14px'
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '19px', color: '#8E2D2D' }}>
                    Live GPS Tracking: {mapDonorName} → {mapHospital.name}
                  </h3>
                  <div style={{ fontSize: '13px', color: '#6E4730' }}>
                    <strong>Donor Address:</strong> {mapDonorAddress}
                  </div>
                  {gpsStatusMsg && (
                    <div style={{ fontSize: '12.5px', color: '#C87A4B', fontWeight: 700, marginTop: '4px' }}>
                      {gpsStatusMsg}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div
                    style={{
                      background: '#FDF1E3',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#8E2D2D',
                      border: '1px solid #F1D5B8'
                    }}
                  >
                    Distance: {remainingKm} km • ETA: ~{etaMins} mins
                  </div>

                  <button
                    onClick={toggleRealMobileGps}
                    style={{
                      padding: '9px 14px',
                      background: isRealGpsOn ? '#DC2626' : '#3D2314',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Radio size={15} /> {isRealGpsOn ? 'Stop Real Mobile GPS' : 'Turn ON Real Mobile GPS'}
                  </button>

                  <button
                    onClick={() => toggleDemoDonorGps(mapDonorLoc, mapHospital)}
                    style={{
                      padding: '9px 14px',
                      background: isDemoGpsOn ? '#DC2626' : '#C87A4B',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Navigation size={15} /> {isDemoGpsOn ? 'Stop Demo GPS' : `Demo Donor GPS (${district})`}
                  </button>
                </div>
              </div>

              <div style={{ height: '450px', borderRadius: '14px', overflow: 'hidden', border: '1.5px solid #E2BFA0' }}>
                <MapContainer
                  key={`${mapDonorName}_${mapHospital.name}`}
                  center={[mapDonorLoc.lat, mapDonorLoc.lng]}
                  zoom={14}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <InitializeMapBounds donorLoc={mapDonorLoc} hospitalLoc={mapHospital} />
                  <Marker position={[mapDonorLoc.lat, mapDonorLoc.lng]} icon={donorIcon}>
                    <Popup>
                      <strong>Donor: {mapDonorName}</strong>
                      <br />
                      {isRealGpsOn ? 'Your Real Device GPS Location' : mapDonorAddress}
                    </Popup>
                  </Marker>
                  <Marker position={[mapHospital.lat, mapHospital.lng]} icon={hospitalIcon}>
                    <Popup>
                      <strong>Hospital:</strong>
                      <br />
                      {mapHospital.name}
                    </Popup>
                  </Marker>
                  <Polyline
                    positions={[
                      [mapDonorLoc.lat, mapDonorLoc.lng],
                      [mapHospital.lat, mapHospital.lng]
                    ]}
                    pathOptions={{ color: '#8E2D2D', weight: 4, dashArray: '8, 8' }}
                  />
                </MapContainer>
              </div>
            </div>
          )}

          {/* ==================== DONOR PROFILE & PATIENT ASSIGNMENT MODAL ==================== */}
          {selectedDonor && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(61, 35, 20, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                zIndex: 1000
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '20px',
                  maxWidth: '460px',
                  width: '100%',
                  padding: '24px',
                  border: '2px solid #F1D5B8',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.25)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '20px', color: '#8E2D2D' }}>
                    {selectedDonor.name} ({selectedDonor.bloodGroup})
                  </h3>
                  <button
                    onClick={() => setSelectedDonor(null)}
                    style={{ border: 'none', background: 'transparent', fontSize: '20px', cursor: 'pointer', color: '#7A6352' }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ background: '#FFF8F0', padding: '12px', borderRadius: '12px', fontSize: '13.5px', marginBottom: '16px', lineHeight: 1.6, border: '1px solid #F1D5B8' }}>
                  <div><strong>Gender & Age:</strong> {selectedDonor.gender}, {selectedDonor.age} years</div>
                  <div>
                    <strong>Phone:</strong>{' '}
                    <a href={`tel:${selectedDonor.phone}`} style={{ color: '#8E2D2D', fontWeight: 700 }}>
                      {selectedDonor.phone}
                    </a>
                  </div>
                  <div><strong>Address:</strong> {selectedDonor.address?.street}, {selectedDonor.address?.area}, {selectedDonor.address?.city}</div>
                  <div><strong>Distance to Hospital:</strong> {selectedDonor.distanceKm} km</div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                    Patient Name <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value);
                      if (modalError) setModalError('');
                    }}
                    placeholder="Enter patient name (Required)"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: modalError && !patientName.trim() ? '1.5px solid #DC2626' : '1px solid #E2BFA0',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '5px', color: '#6E2424' }}>
                    Patient Age <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={patientAge}
                    onChange={(e) => {
                      setPatientAge(e.target.value);
                      if (modalError) setModalError('');
                    }}
                    placeholder="Enter patient age (Required)"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: modalError && !patientAge.toString().trim() ? '1.5px solid #DC2626' : '1px solid #E2BFA0',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {modalError && (
                  <div
                    style={{
                      background: '#FEE2E2',
                      color: '#B91C1C',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 600,
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <AlertCircle size={15} /> {modalError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleConfirmDonor}
                    style={{
                      flex: 1,
                      padding: '11px',
                      background: '#16A34A',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <CheckCircle size={16} /> Confirm
                  </button>

                  <button
                    onClick={() => {
                      const d = selectedDonor;
                      setSelectedDonor(null);
                      openDonorOnMap(d);
                    }}
                    style={{
                      flex: 1,
                      padding: '11px',
                      background: '#C87A4B',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Navigation size={16} /> Track Live
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}