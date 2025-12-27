import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { UserProvider } from './context/UserContext';
import Navigation from './components/Navigation';
import SplashScreen from './components/SplashScreen';
import PageTransition from './components/PageTransition';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

// Pages
import Home from './components/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clubs from './components/Clubs';
import ClubDetails from './pages/ClubDetails';
import Events from './components/Events';
import EventDetails from './pages/EventDetails';
import Announcements from './pages/Announcements';
import MeetUp from './pages/MeetUp';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import CreateClub from './pages/CreateClub';
import CreateEvent from './pages/CreateEvent';
import CreateAnnouncement from './pages/CreateAnnouncement';
import AdminDashboard from './pages/AdminDashboard';
import Search from './pages/Search';
import Membership from './pages/Membership';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Check if splash has been shown before
    const splashShown = sessionStorage.getItem('splashShown');
    if (splashShown) {
      setShowSplash(false);
    } else {
      // Show splash for 5 seconds
      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem('splashShown', 'true');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  if (showSplash) {
    return (
      <SplashScreen
        onComplete={() => {
          setShowSplash(false);
          sessionStorage.setItem('splashShown', 'true');
        }}
      />
    );
  }

  return (
    <AuthProvider>
      <UserProvider>
        <Router>
          <div className="App">
            <Navigation />
            <main className="main-content">
              <Routes>
                <Route 
                  path="/" 
                  element={
                    <PageTransition>
                      <Home />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/login" 
                  element={
                    <PageTransition>
                      <Login />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/register" 
                  element={
                    <PageTransition>
                      <Register />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/dashboard" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/clubs" 
                  element={
                    <PageTransition>
                      <Clubs />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/clubs/:id" 
                  element={
                    <PageTransition>
                      <ClubDetails />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/events" 
                  element={
                    <PageTransition>
                      <Events />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/events/:id" 
                  element={
                    <PageTransition>
                      <EventDetails />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/announcements" 
                  element={
                    <PageTransition>
                      <Announcements />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/meetup" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <MeetUp />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/profile" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/notifications" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/create/club" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <CreateClub />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/create/event" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <CreateEvent />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/create/announcement" 
                  element={
                    <PageTransition>
                      <ProtectedRoute>
                        <CreateAnnouncement />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/admin" 
                  element={
                    <PageTransition>
                      <ProtectedRoute requireAdmin={true}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/search" 
                  element={
                    <PageTransition>
                      <Search />
                    </PageTransition>
                  } 
                />
                <Route 
                  path="/membership" 
                  element={
                    <PageTransition>
                      <Membership />
                    </PageTransition>
                  } 
                />
              </Routes>
            </main>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#A51C30',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 4000,
                  iconTheme: {
                    primary: '#dc3545',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </Router>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;
