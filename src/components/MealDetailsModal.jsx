import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, Users } from 'lucide-react';
import { auth, db } from '../firebase/config.js';
import { doc, updateDoc, arrayUnion, getDoc, arrayRemove } from 'firebase/firestore';

function MealDetailsModal({ meal, onClose }) {
  const [attendeeProfiles, setAttendeeProfiles] = useState([]);
  const [pendingProfiles, setPendingProfiles] = useState([]);
  const currentUser = auth.currentUser;

  // This "Effect" runs whenever the modal opens with a new meal.
  // Its job is to fetch the names/profiles for all IDs in the attendee/pending lists.
  useEffect(() => {
    const fetchProfiles = async (userIds) => {
      if (!userIds || userIds.length === 0) return [];
      const profiles = await Promise.all(
        userIds.map(async (uid) => {
          const userDoc = await getDoc(doc(db, "users", uid));
          return userDoc.exists() ? { id: uid, ...userDoc.data() } : { id: uid, name: 'A User' };
        })
      );
      return profiles;
    };

    if (meal) {
      fetchProfiles(meal.approvedAttendees).then(setAttendeeProfiles);
      fetchProfiles(meal.pendingRequests).then(setPendingProfiles);
    }
  }, [meal]); // Rerun this logic if the 'meal' prop changes

  if (!meal) return null;

  // --- New Logic to determine the user's status relative to the meal ---
  const isCreator = currentUser?.uid === meal.creatorId;
  const isPending = meal.pendingRequests?.includes(currentUser?.uid);
  const isApproved = meal.approvedAttendees?.includes(currentUser?.uid);

  // --- New Handlers for Requesting, Approving, and Denying ---
  const handleRequestToJoin = async () => {
    if (!currentUser) return alert("You must be logged in.");
    const mealDocRef = doc(db, "plannedMeals", meal.id);
    await updateDoc(mealDocRef, {
      pendingRequests: arrayUnion(currentUser.uid)
    });
    alert("Your request has been sent to the host!");
    onClose();
  };
  
  const handleApprove = async (userId) => {
    const mealDocRef = doc(db, "plannedMeals", meal.id);
    await updateDoc(mealDocRef, {
      pendingRequests: arrayRemove(userId),
      approvedAttendees: arrayUnion(userId)
    });
    alert("User approved!");
    onClose(); // Close and reopen to see updated lists
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Date not set';
    return timestamp.toDate().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 relative" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{meal.title}</h2>
        <p className="text-sm text-gray-500 mb-4">Hosted by {meal.creatorName}</p>
        
        <div className="space-y-3 text-gray-700 border-t pt-4">
          {/* ... meal details ... */}
        </div>

        {/* --- MODIFIED "Who's Going?" Section --- */}
        <div className="mt-4 border-t pt-4">
          <h3 className="font-semibold mb-2">Guest List ({attendeeProfiles.length})</h3>
          <div className="flex flex-col gap-2">
            {attendeeProfiles.map(p => <div key={p.id} className="bg-gray-100 p-2 rounded">{p.name}</div>)}
          </div>
        </div>

        {/* --- NEW Section for Pending Requests (only visible to creator) --- */}
        {isCreator && meal.pendingRequests?.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <h3 className="font-semibold mb-2 text-brand-pink">Pending Requests ({pendingProfiles.length})</h3>
            <div className="flex flex-col gap-2">
              {pendingProfiles.map(p => (
                <div key={p.id} className="bg-yellow-100 p-2 rounded flex justify-between items-center">
                  <span>{p.name}</span>
                  <button onClick={() => handleApprove(p.id)} className="bg-green-500 text-white text-xs px-2 py-1 rounded hover:bg-green-600">Approve</button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* --- MODIFIED Action Button --- */}
        <div className="mt-6 flex justify-end">
          {!isCreator && (
            <button
              onClick={handleRequestToJoin}
              disabled={!meal.isOpen || isPending || isApproved}
              className={`py-2 px-4 rounded text-white font-semibold transition-colors ${
                !meal.isOpen ? 'bg-gray-400 cursor-not-allowed' :
                isApproved ? 'bg-green-500 cursor-not-allowed' :
                isPending ? 'bg-yellow-500 cursor-not-allowed' :
                'bg-brand-pink hover:bg-pink-700'
              }`}
            >
              {!meal.isOpen ? 'Meal Closed' : isApproved ? "You're Going!" : isPending ? 'Request Sent' : 'Request to Join'}
            </button>
          )}
        </div>

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={24} /></button>
      </div>
    </div>
  );
}

export default MealDetailsModal;