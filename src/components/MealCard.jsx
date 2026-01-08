import React from 'react';
import { Clock, MapPin, Users } from 'lucide-react'; // Some nice icons

// This component receives a single 'prop' called 'meal', which is an object
// containing all the data for one meal plan from Firestore.
function MealCard({ meal,onViewDetails }) {
  // A helper function to format the Firestore Timestamp into a readable string
  const formatDate = (timestamp) => {
    if (!timestamp) return 'Date not set';
    // toDate() converts the Firestore Timestamp to a standard JavaScript Date object
    return timestamp.toDate().toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    // --- This is the key for your "grayed-out" feature ---
    // We conditionally add CSS classes based on whether the meal.isOpen is true or false.
    <div 
      className={`bg-white rounded-lg shadow-md p-4 border-l-4 transition-all ${
        meal.isOpen 
          ? 'border-brand-pink' // Style for open plans
          : 'border-gray-400 opacity-60' // Style for closed plans
      }`}
    >
      <h3 className="text-xl font-bold text-gray-800">{meal.title}</h3>
      <p className="text-sm text-gray-500 mb-3">
        Hosted by {meal.creatorName}
        {/* Display a "Closed" badge if the plan is no longer open */}
        {!meal.isOpen && <span className="ml-2 font-semibold text-white bg-gray-500 px-2 py-0.5 rounded-full text-xs">CLOSED</span>}
      </p>

      <div className="space-y-2 text-gray-700">
        <div className="flex items-center gap-2">
          <Clock size={16} />
          <span>{formatDate(meal.eventTimestamp)}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span>{meal.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users size={16} />
          <span>Looking for {meal.groupSize} people</span>
        </div>
      </div>

      <div className="mt-4 text-right">
        <button onClick={onViewDetails} className="font-semibold text-brand-pink hover:underline">
          View Details
        </button>
      </div>
    </div>
  );
}

export default MealCard;