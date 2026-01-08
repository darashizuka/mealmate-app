import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config.js';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowLeft, Save, User, Radio } from 'lucide-react';

function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    gender: '',
    interests: [],
    isLive: false // Track spontaneous "Go Live" status
  });

  // EXACT same list from your CreateProfile.jsx
  const availableInterests = [
    'Adventure', 'Animals', 'Anime', 'Art', 'Astrology', 'Athletics', 'Baking', 'Blogging', 'Board Games', 'Books', 'Boxing', 'Business', 'Camping', 'Cars', 'Chess', 'Cinema', 'Coding', 'Coffee', 'Cooking', 'Crafts', 'Cricket', 'Cycling', 'Dancing', 'Design', 'Dining Out', 'DIY', 'Dogs', 'Drawing', 'Drama', 'Entrepreneurship', 'Environment', 'Esports', 'Exercise', 'Fashion', 'Festivals', 'Fishing', 'Fitness', 'Foodie', 'Football', 'Gardening', 'Gaming', 'Geopolitics', 'Golf', 'Gym', 'Hiking', 'History', 'Horror Movies', 'Houseplants', 'Ice Skating', 'Instruments', 'Investing', 'Interior Design', 'Jogging', 'Journalism', 'Karaoke', 'K-Pop', 'Knitting', 'Language Learning', 'Leadership', 'Literature', 'Live Music', 'Makeup', 'Martial Arts', 'Meditation', 'Movies', 'Museums', 'Music', 'Mythology', 'Nature', 'Networking', 'Nightlife', 'Nonfiction', 'Outdoors', 'Origami', 'Painting', 'Pets', 'Philosophy', 'Photography', 'Pilates', 'Poetry', 'Politics', 'Pottery', 'Podcasts', 'Programming', 'Puzzles', 'Quizzing', 'Reading', 'Robotics', 'Rock Climbing', 'Road Trips', 'Running', 'Salsa', 'Science', 'Sci-Fi', 'Shopping', 'Singing', 'Skateboarding', 'Skiing', 'Social Media', 'Spirituality', 'Sports', 'Squash', 'Startups', 'Surfing', 'Swimming', 'Table Tennis', 'Tech', 'Tennis', 'Theatre', 'TikTok', 'Traveling', 'Trivia', 'Ukulele', 'Urban Exploration', 'Veganism', 'Video Games', 'Vintage', 'Volleyball', 'Volunteering', 'Walking', 'Watching TV', 'Weightlifting', 'Wellness', 'Wine Tasting', 'Writing', 'Xbox', 'Yoga', 'YouTube', 'Zodiac Signs', 'Zumba'
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData({
            ...data,
            interests: data.interests || [],
            isLive: data.isLive || false
          });
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleUpdate = async () => {
    try {
      const user = auth.currentUser;
      await updateDoc(doc(db, "users", user.uid), profileData);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to update profile.");
    }
  };

  const toggleInterest = (interest) => {
    if (!isEditing) return;
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const toggleLiveStatus = async () => {
    const newStatus = !profileData.isLive;
    setProfileData(prev => ({ ...prev, isLive: newStatus }));
    
    // Update live status immediately in DB
    const user = auth.currentUser;
    if (user) {
      await updateDoc(doc(db, "users", user.uid), { isLive: newStatus });
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading Profile...</div>;

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="text-gray-600 hover:text-brand-pink">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">My Profile</h1>
        </div>
        
        {/* GO LIVE TOGGLE */}
        <button 
          onClick={toggleLiveStatus}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${
            profileData.isLive 
            ? 'bg-red-500 text-white animate-pulse' 
            : 'bg-gray-100 text-gray-500'
          }`}
        >
          <Radio size={18} />
          {profileData.isLive ? 'LIVE NOW' : 'GO LIVE'}
        </button>
      </header>

      <main className="p-6 max-w-2xl mx-auto mt-4">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-brand-pink h-32 w-full relative">
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                <div className="w-full h-full bg-pink-50 rounded-full flex items-center justify-center text-brand-pink">
                  <User size={48} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 px-8 pb-8 space-y-6">
            {/* Name Section */}
            <div>
              <label className="block text-xs uppercase font-black text-gray-400 mb-1">Full Name</label>
              {isEditing ? (
                <input 
                  className="w-full p-3 border-2 border-gray-100 rounded-xl focus:border-brand-pink outline-none transition-colors"
                  value={profileData.name}
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                />
              ) : (
                <p className="text-2xl font-bold text-gray-800">{profileData.name}</p>
              )}
            </div>

            {/* Bio Section */}
            <div>
              <label className="block text-xs uppercase font-black text-gray-400 mb-1">Bio</label>
              {isEditing ? (
                <textarea 
                  className="w-full p-3 border-2 border-gray-100 rounded-xl h-32 focus:border-brand-pink outline-none transition-colors resize-none"
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="text-gray-600 leading-relaxed italic">
                  {profileData.bio ? `"${profileData.bio}"` : "No bio added yet."}
                </p>
              )}
            </div>

            {/* Gender Section */}
            <div>
              <label className="block text-xs uppercase font-black text-gray-400 mb-1">Gender</label>
              {isEditing ? (
                <select
                  value={profileData.gender}
                  onChange={(e) => setProfileData({...profileData, gender: e.target.value})}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl focus:border-brand-pink outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              ) : (
                <span className="inline-block bg-gray-100 px-4 py-1 rounded-full text-sm font-medium text-gray-700">
                  {profileData.gender}
                </span>
              )}
            </div>

            {/* Interests Section - EXACT SAME STYLE AS CreateProfile */}
            <div>
              <label className="block text-xs uppercase font-black text-gray-400 mb-2">Interests</label>
              <div className={`flex flex-wrap gap-2 ${isEditing ? 'max-h-60 overflow-y-auto p-4 border-2 border-dashed border-gray-100 rounded-2xl' : ''}`}>
                {(isEditing ? availableInterests : profileData.interests).map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    disabled={!isEditing}
                    className={`px-3 py-1 text-sm font-semibold rounded-full border-2 transition-all ${
                      profileData.interests.includes(interest)
                        ? 'bg-brand-pink text-white border-brand-pink'
                        : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                    } ${!isEditing && !profileData.interests.includes(interest) ? 'hidden' : ''}`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-6 border-t flex gap-4">
              {isEditing ? (
                <>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdate}
                    className="flex-1 py-4 bg-brand-pink text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-pink-100 hover:bg-pink-600 transition-all"
                  >
                    <Save size={20} /> Save Changes
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="w-full py-4 border-2 border-brand-pink text-brand-pink rounded-xl font-bold hover:bg-pink-50 transition-colors"
                >
                  Edit My Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;