import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from '../firebase/config.js';
import { collection, query, where, onSnapshot, Timestamp, orderBy } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Search, UserCircle, LogOut, X, MessageSquare } from 'lucide-react';
import PlanMealModal from './PlanMealModal.jsx';
import MealCard from './MealCard.jsx';
import MealDetailsModal from './MealDetailsModal.jsx';

function Dashboard() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mealPlans, setMealPlans] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedCity, setSelectedCity] = useState('');
  const locationInputRef = useRef(null);

  useEffect(() => {
    if (window.google && locationInputRef.current) {
      const autocomplete = new window.google.maps.places.Autocomplete(
        locationInputRef.current, { types: ['(cities)'] }
      );
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place && place.address_components) {
          const cityOnly = place.address_components[0].long_name;
          setSelectedCity(cityOnly);
        }
      });
    }
  }, []);

  useEffect(() => {
    let q;
    const mealsCollectionRef = collection(db, 'plannedMeals');
    const now = Timestamp.now();

    if (selectedCity) {
      q = query(
        mealsCollectionRef, 
        where("city", "==", selectedCity), 
        where("eventTimestamp", ">", now), 
        orderBy("eventTimestamp", "asc")
      );
    } else {
      q = query(
        mealsCollectionRef, 
        where("eventTimestamp", ">", now), 
        orderBy("eventTimestamp", "asc")
      );
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const plans = [];
      querySnapshot.forEach((doc) => {
        plans.push({ id: doc.id, ...doc.data() });
      });
      setMealPlans(plans);
    }, (error) => {
      console.error("Error fetching meal plans:", error);
    });

    return () => unsubscribe();
  }, [selectedCity]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full">
      <header className="bg-white shadow-md p-4 flex justify-between items-center sticky top-0 z-30">
        <h1 className="text-2xl font-bold text-brand-pink cursor-pointer" onClick={() => navigate('/dashboard')}>
          MealMate
        </h1>
        <nav className="flex items-center gap-4 sm:gap-6">
          {/* Messages Tab */}
          <button 
  onClick={() => navigate('/chat')} 
  className="flex items-center gap-2 text-gray-600 hover:text-brand-pink transition-colors"
>
  <MessageSquare size={20} />
  <span className="font-semibold hidden sm:inline">Messages</span>
</button>

          <button 
            onClick={() => navigate('/profile')} 
            className="flex items-center gap-2 text-gray-600 hover:text-brand-pink transition-colors"
          >
            <UserCircle size={20} />
            <span className="font-semibold hidden sm:inline">My Profile</span>
          </button>
          
          <button onClick={handleLogout} className="flex items-center gap-2 font-semibold text-white bg-brand-pink py-2 px-4 rounded-lg hover:bg-pink-700 transition-colors">
            <LogOut size={20} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </nav>
      </header>

      <main className="p-6 md:p-8 max-w-7xl mx-auto">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <div className="relative mb-4">
            <label htmlFor="location-search" className="sr-only">Search by City</label>
            <input ref={locationInputRef} id="location-search" type="text" placeholder="Search by City..." className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-pink outline-none" />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            {selectedCity && (
              <button onClick={() => { setSelectedCity(''); if (locationInputRef.current) { locationInputRef.current.value = ''; } }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand-pink">
                <X size={20} />
              </button>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={() => setIsModalOpen(true)} className="flex-1 py-4 text-lg font-bold text-white bg-brand-pink rounded-xl hover:bg-pink-600 transition-all shadow-lg shadow-pink-100">
              + Plan a Meal
            </button>
            <button 
              onClick={() => navigate('/spontaneous')} 
              className="flex-1 py-4 text-lg font-bold text-white bg-teal-500 rounded-xl hover:bg-teal-600 transition-all shadow-lg shadow-teal-100"
            >
              Eat Now
            </button>
          </div>
        </div>
        
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{selectedCity ? `Meals in ${selectedCity}` : 'All Available Meals'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mealPlans.length > 0 ? (
              mealPlans.map(meal => (
                <MealCard key={meal.id} meal={meal} onViewDetails={() => setSelectedMeal(meal)} />
              ))
            ) : (
              <p className="text-gray-500 col-span-full text-center mt-4">{selectedCity ? `No meals found for ${selectedCity}. Be the first to plan one!` : 'No upcoming meals found. Why not plan one?'}</p>
            )}
          </div>
        </div>
      </main>

      <PlanMealModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <MealDetailsModal meal={selectedMeal} onClose={() => setSelectedMeal(null)} />
    </div>
  );
}

export default Dashboard;