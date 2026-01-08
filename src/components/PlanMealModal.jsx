import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { auth, db } from '../firebase/config'; // Fixed the import path to be more standard
import { collection, addDoc, Timestamp, doc, getDoc } from 'firebase/firestore';

function PlanMealModal({ isOpen, onClose }) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [groupSize, setGroupSize] = useState(2);
  
  const locationInputRef = useRef(null);
  const cityInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && window.google) {
      setTimeout(() => {
        if (locationInputRef.current) {
          const locationAutocomplete = new window.google.maps.places.Autocomplete(locationInputRef.current);
          locationAutocomplete.addListener('place_changed', () => {
            const place = locationAutocomplete.getPlace();
            if (place && place.formatted_address) {
              setLocation(place.formatted_address);
              let cityComponent = '';
              if (place.address_components) {
                for (const component of place.address_components) {
                  if (component.types.includes('locality')) {
                    cityComponent = component.long_name;
                    break;
                  }
                }
              }
              if (cityComponent) setCity(cityComponent);
            }
          });
        }

        if (cityInputRef.current) {
          const cityAutocomplete = new window.google.maps.places.Autocomplete(
            cityInputRef.current,
            { types: ['(cities)'] }
          );
          cityAutocomplete.addListener('place_changed', () => {
            const place = cityAutocomplete.getPlace();
            if (place && place.address_components) {
                // Extract JUST the city name for consistency in search results
                const cityOnly = place.address_components[0].long_name;
                setCity(cityOnly);
            }
          });
        }
      }, 100); 
    }
  }, [isOpen]);

  const handlePublish = async () => {
    if (!title || !location || !city || !date || !time || !groupSize) {
      alert("Please fill out all fields."); return;
    }
    const user = auth.currentUser; 
    if (!user) {
      alert("Please log in to publish a meal.");
      return;
    }
    
    try {
      // Get the latest profile data to include Gender in the meal card
      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);
      const userData = userDoc.exists() ? userDoc.data() : {};
      
      const eventDateTime = new Date(`${date}T${time}`);
      const newMealPlan = {
        title, 
        location, 
        city,
        eventTimestamp: Timestamp.fromDate(eventDateTime),
        groupSize: parseInt(groupSize, 10), 
        creatorId: user.uid, 
        creatorName: userData.name || user.displayName || "A User",
        creatorGender: userData.gender || "Not specified", // Added gender field
        approvedAttendees: [user.uid], 
        pendingRequests: [], 
        isOpen: true, 
        createdAt: Timestamp.now(),
      };
      
      await addDoc(collection(db, 'plannedMeals'), newMealPlan);
      alert("Your meal plan has been published!");
      
      // Reset form
      setTitle('');
      setLocation('');
      setCity('');
      setDate('');
      setTime('');
      setGroupSize(2);
      
      onClose();
    } catch (error) { 
      console.error("Error publishing meal:", error); 
      alert("Failed to publish meal. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Plan Your Meal</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meal Title</label>
            <input 
              type="text" 
              placeholder="e.g. Sushi Night at Oishii" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant/Location</label>
            <input 
              ref={locationInputRef} 
              type="text" 
              placeholder="Search for a place..." 
              defaultValue={location} 
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input 
              ref={cityInputRef} 
              type="text" 
              placeholder="Confirm city" 
              defaultValue={city} 
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all"
            />
          </div>

          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                className="w-full p-3 border border-gray-200 rounded-xl outline-none"
              />
            </div>
            <div className="w-1/2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
              <input 
                type="time" 
                value={time} 
                onChange={(e) => setTime(e.target.value)} 
                className="w-full p-3 border border-gray-200 rounded-xl outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">How many people are you looking for?</label>
            <input 
              type="number" 
              min="1" 
              max="20"
              value={groupSize} 
              onChange={(e) => setGroupSize(e.target.value)} 
              className="w-full p-3 border border-gray-200 rounded-xl outline-none"
            />
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-bold transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handlePublish} 
            className="flex-1 py-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-bold transition-all transform active:scale-95 shadow-lg shadow-pink-200"
          >
            Publish Plan
          </button>
        </div>
      </div>
    </div>
  );
}

export default PlanMealModal;