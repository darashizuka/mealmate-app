import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config.js'; 
import { doc, setDoc } from 'firebase/firestore'; 

function CreateProfile({ setProfileComplete }) {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [gender, setGender] = useState('');
  const availableInterests = [
  'Adventure', 'Animals', 'Anime', 'Art', 'Astrology', 'Athletics', 'Baking', 'Blogging', 'Board Games', 'Books', 'Boxing', 'Business', 'Camping', 'Cars', 'Chess', 'Cinema', 'Coding', 'Coffee', 'Cooking', 'Crafts', 'Cricket', 'Cycling', 'Dancing', 'Design', 'Dining Out', 'DIY', 'Dogs', 'Drawing', 'Drama', 'Entrepreneurship', 'Environment', 'Esports', 'Exercise', 'Fashion', 'Festivals', 'Fishing', 'Fitness', 'Foodie', 'Football', 'Gardening', 'Gaming', 'Geopolitics', 'Golf', 'Gym', 'Hiking', 'History', 'Horror Movies', 'Houseplants', 'Ice Skating', 'Instruments', 'Investing', 'Interior Design', 'Jogging', 'Journalism', 'Karaoke', 'K-Pop', 'Knitting', 'Language Learning', 'Leadership', 'Literature', 'Live Music', 'Makeup', 'Martial Arts', 'Meditation', 'Movies', 'Museums', 'Music', 'Mythology', 'Nature', 'Networking', 'Nightlife', 'Nonfiction', 'Outdoors', 'Origami', 'Painting', 'Pets', 'Philosophy', 'Photography', 'Pilates', 'Poetry', 'Politics', 'Pottery', 'Podcasts', 'Programming', 'Puzzles', 'Quizzing', 'Reading', 'Robotics', 'Rock Climbing', 'Road Trips', 'Running', 'Salsa', 'Science', 'Sci-Fi', 'Shopping', 'Singing', 'Skateboarding', 'Skiing', 'Social Media', 'Spirituality', 'Sports', 'Squash', 'Startups', 'Surfing', 'Swimming', 'Table Tennis', 'Tech', 'Tennis', 'Theatre', 'TikTok', 'Traveling', 'Trivia', 'Ukulele', 'Urban Exploration', 'Veganism', 'Video Games', 'Vintage', 'Volleyball', 'Volunteering', 'Walking', 'Watching TV', 'Weightlifting', 'Wellness', 'Wine Tasting', 'Writing', 'Xbox', 'Yoga', 'YouTube', 'Zodiac Signs', 'Zumba'
];
  const [selectedInterests, setSelectedInterests] = useState([]);

  const handleInterestClick = (interest) => {
  // Check if the interest is already in our "notebook"
  if (selectedInterests.includes(interest)) {
    // If yes, "peel it off" by filtering it out of the array
    setSelectedInterests(selectedInterests.filter(item => item !== interest));
  } else {
    // If no, "add the sticker" by adding it to the array
    setSelectedInterests([...selectedInterests, interest]);
  }
};
  const navigate = useNavigate();

  const handleSaveProfile = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Error: You're not logged in!");
      return;
    }

    if (!name || !bio) {
      alert("Please fill out both your name and interests.");
      return;
    }

    try {
      const userDocRef = doc(db, "users", user.uid);

      await setDoc(userDocRef, {
        name: name,
        bio: bio,
        email: user.email,
        interests: selectedInterests,
        gender: gender,
        profileComplete: true 
      });

      setProfileComplete(true); 

      navigate('/dashboard');

    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Could not save profile. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800">Create Your Profile</h2>
          <p className="mt-2 text-gray-500">This info will be visible to your future MealMates!</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Preferred Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-pink focus:border-brand-pink"
              placeholder="e.g., Alex"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700"></label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} 
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-pink focus:border-brand-pink"
              placeholder="Tell us about yourself. What do you like to talk about?"
              rows="4"
            />    
            
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Your Interests
            </label>
         
            <div className="h-40 p-2 border border-gray-300 rounded-md overflow-y-auto custom-scrollbar flex flex-wrap gap-2 hover:border-brand-pink transition-colors">
              {availableInterests.map((interest) => (
                <button
                  key={interest}
                  type="button" 
                  onClick={() => handleInterestClick(interest)}
                  className={`px-3 py-1 text-sm font-semibold rounded-full border-2 transition-colors h-fit ${ // Added h-fit
                    selectedInterests.includes(interest)
                      ? 'bg-brand-pink text-white border-brand-pink'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>

            <div>
  <label className="block text-sm font-medium text-gray-700">
    Gender
  </label>
  <select
    value={gender}
    onChange={(e) => setGender(e.target.value)}
    className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-pink focus:border-brand-pink"
  >
    <option value="" disabled>Select an option...</option>
    <option value="Male">Male</option>
    <option value="Female">Female</option>
    <option value="Other">Other</option>
    <option value="Prefer not to say">Prefer not to say</option>
  </select>
</div>
          </div>
          </div>
        </div>
        <div className="flex flex-col">
          <button type="button" onClick={handleSaveProfile}
            className="w-full px-4 py-2 text-lg font-semibold text-white bg-brand-pink rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-pink transition-colors"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateProfile;