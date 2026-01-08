import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth, db } from './firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import Auth from './components/Auth.jsx';
import CreateProfile from './components/CreateProfile.jsx';
import Dashboard from './components/Dashboard.jsx';
import SpontaneousMode from './components/SpontaneousMode.jsx';
import Profile from './components/Profile';
import Chat from './components/Chat.jsx'; // 1. Import the Chat component

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [profileComplete, setProfileComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists() && userDoc.data().profileComplete) {
          setProfileComplete(true);
        } else {
          setProfileComplete(false);
        }
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        setProfileComplete(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-pink"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/" element={!currentUser ? <Auth /> : <Navigate to="/dashboard" />} />

        {/* Profile Creation */}
        <Route 
          path="/create-profile" 
          element={currentUser && !profileComplete ? <CreateProfile setProfileComplete={setProfileComplete} /> : <Navigate to="/dashboard" />} 
        />

        {/* Main Dashboard */}
        <Route 
          path="/dashboard" 
          element={currentUser && profileComplete ? <Dashboard /> : (currentUser ? <Navigate to="/create-profile" /> : <Navigate to="/" />)} 
        />

        <Route path="/profile" element={currentUser ? <Profile /> : <Navigate to="/" />} />

        <Route 
          path="/spontaneous" 
          element={currentUser && profileComplete ? <SpontaneousMode /> : <Navigate to="/" />} 
        />

        {/* 2. ADDED CHAT ROUTES HERE */}
        {/* Inbox View */}
        <Route 
          path="/chat" 
          element={currentUser && profileComplete ? <Chat /> : <Navigate to="/" />} 
        />
        
        {/* Individual Chat View */}
        <Route 
          path="/chat/:chatPartnerId" 
          element={currentUser && profileComplete ? <Chat /> : <Navigate to="/" />} 
        />

        {/* 3. CATCH-ALL ROUTE (Prevents blank pages for unknown URLs) */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;