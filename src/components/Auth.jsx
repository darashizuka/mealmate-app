import React, { useState } from 'react';
import { auth } from '../firebase/config.js'; 
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSignUp = async () => {
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      navigate('/create-profile');
      console.log("User created successfully!", userCredential.user);
      alert("Success! You've signed up.");
    } catch (error) {
      console.error("Error signing up:", error.message);
      alert(`Error: ${error.message}`);
    }
  };

  const handleLogin = async () => {
  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  try {
    // Use the signIn function we just imported
    await signInWithEmailAndPassword(auth, email, password);

    // After a successful login, send the user to the main dashboard
    navigate('/dashboard');

  } catch (error) {
    console.error("Error logging in:", error.message);
    alert(`Error: ${error.message}`);
  }
};

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800">Welcome to MealMate</h2>
          <p className="mt-2 text-gray-500">Find someone to eat with.</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email address</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-pink focus:border-brand-pink"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-brand-pink focus:border-brand-pink"
              placeholder="6+ characters"
            />
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <button onClick={handleSignUp}
            className="w-full px-4 py-2 text-lg font-semibold text-white bg-brand-pink rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-pink transition-colors"
          >
            Sign Up
          </button>
          <button onClick={handleLogin}
            className="w-full px-4 py-2 text-lg font-semibold text-brand-pink bg-pink-100 rounded-md hover:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-pink transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;