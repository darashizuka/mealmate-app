import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader, User, X, MessageCircle, Radio } from 'lucide-react';
import { db, auth } from '../firebase/config.js';
import { collection, query, where, onSnapshot, doc, getDoc, updateDoc } from 'firebase/firestore';

function SpontaneousMode() {
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [liveUsers, setLiveUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const markersRef = useRef({});

  // 1. Get current user's location and live status
  useEffect(() => {
    const init = async () => {
      // Get Live Status from DB
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setIsLive(userDoc.data().isLive || false);
        }
      }

      // Get Location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
            setUserLocation(pos);
            setIsLoading(false);
          },
          () => {
            setUserLocation({ lat: 29.7604, lng: -95.3698 });
            setIsLoading(false);
          }
        );
      }
    };
    init();
  }, []);

  // 2. Listen for other "Live" users
  useEffect(() => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("isLive", "==", true));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const users = [];
      snapshot.forEach((doc) => {
        if (doc.id !== auth.currentUser?.uid) {
          users.push({ id: doc.id, ...doc.data() });
        }
      });
      setLiveUsers(users);
    });

    return () => unsubscribe();
  }, []);

  // 3. Initialize Map
  useEffect(() => {
    if (userLocation && mapRef.current && !map) {
      const googleMap = new window.google.maps.Map(mapRef.current, {
        center: userLocation,
        zoom: 14,
        disableDefaultUI: true,
        styles: [{ featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }]
      });

      // User Marker
      new window.google.maps.Marker({
        position: userLocation,
        map: googleMap,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: "#4285F4",
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: "white",
        }
      });

      setMap(googleMap);
    }
  }, [userLocation, map]);

  // 4. Manage Markers
  useEffect(() => {
    if (!map) return;
    
    liveUsers.forEach(user => {
      if (!markersRef.current[user.id]) {
        // Random offset for demo if lat/lng not in DB
        const lat = user.lat || (userLocation.lat + (Math.random() - 0.5) * 0.01);
        const lng = user.lng || (userLocation.lng + (Math.random() - 0.5) * 0.01);

        const marker = new window.google.maps.Marker({
          position: { lat, lng },
          map: map,
          animation: window.google.maps.Animation.DROP,
          icon: 'https://maps.google.com/mapfiles/ms/icons/pink-dot.png'
        });

        marker.addListener('click', () => setSelectedUser(user));
        markersRef.current[user.id] = marker;
      }
    });
  }, [liveUsers, map, userLocation]);

  const toggleLiveStatus = async () => {
    const newStatus = !isLive;
    setIsLive(newStatus);
    const user = auth.currentUser;
    if (user) {
      await updateDoc(doc(db, "users", user.uid), { isLive: newStatus });
    }
  };

  const handleSayHi = (targetUserId) => {
    // This will navigate to a Chat component we'll build next
    navigate(`/chat/${targetUserId}`);
  };

  return (
    <div className="w-full h-screen flex flex-col relative bg-gray-100 overflow-hidden">
      {/* Absolute Header Overlay */}
      <header className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          <button onClick={() => navigate('/dashboard')} className="bg-white p-3 rounded-full shadow-lg text-gray-600">
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-col gap-3 items-end pointer-events-auto">
          <button 
            onClick={toggleLiveStatus}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-xl transition-all ${
              isLive ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-gray-700'
            }`}
          >
            <Radio size={20} />
            {isLive ? 'YOU ARE LIVE' : 'GO LIVE'}
          </button>
          
          <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-2xl shadow-lg text-sm font-bold text-gray-800">
            {liveUsers.length-1} People Nearby
          </div>
        </div>
      </header>

      <div className="flex-grow">
        {isLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-white">
            <Loader className="animate-spin text-brand-pink mb-4" size={48} />
            <p className="text-gray-500">Locating MealMates...</p>
          </div>
        ) : (
          <div ref={mapRef} className="w-full h-full" />
        )}
      </div>

      {selectedUser && (
        <div className="absolute bottom-0 left-0 right-0 z-30 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg mx-auto p-6 relative">
            <button onClick={() => setSelectedUser(null)} className="absolute top-4 right-4 text-gray-400"><X /></button>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-pink-100 rounded-full flex items-center justify-center text-brand-pink"><User /></div>
              <div>
                <h3 className="text-xl font-bold">{selectedUser.name}</h3>
                <p className="text-sm text-gray-500">{selectedUser.gender}</p>
              </div>
            </div>
            <p className="text-gray-600 italic mb-4">"{selectedUser.bio}"</p>
            <button 
              onClick={() => handleSayHi(selectedUser.id)}
              className="w-full py-4 bg-brand-pink text-white rounded-2xl font-bold flex items-center justify-center gap-2"
            >
              <MessageCircle size={20} /> Say Hi & Grab a Bite!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SpontaneousMode;