import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { CoachesPage } from './pages/CoachesPage';
import { CoachProfilePage } from './pages/CoachProfilePage';
import { BookingPage } from './pages/BookingPage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { AdminPage } from './pages/AdminPage';
import { CreateClubPage } from './pages/CreateClubPage';
import { ScrollToTop } from './components/ScrollToTop';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { useEffect } from 'react';
import { testConnection } from './services/firestoreService';

const AppContent = () => {
  const { loading, user, profile, club } = useFirebase();
  const location = useLocation();

  useEffect(() => {
    testConnection();
  }, []);

  // Update dynamic branding
  useEffect(() => {
    const DEFAULT_PRIMARY = '#1e40af'; // Match index.css default
    const primaryColor = club?.primary_color || DEFAULT_PRIMARY;
    document.documentElement.style.setProperty('--color-primary', primaryColor);
  }, [club]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to club creation if user is logged in but has no club
  const isCreatingClub = location.pathname === '/create-club';
  if (user && profile && !profile.clubId && !isCreatingClub) {
    return <Navigate to="/create-club" replace />;
  }

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen bg-white font-sans selection:bg-blue-50 selection:text-primary">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/coaches" element={<CoachesPage />} />
            <Route path="/coach/:id" element={<CoachProfilePage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/create-club" element={<CreateClubPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default function App() {
  return (
    <FirebaseProvider>
      <Router>
        <AppContent />
      </Router>
    </FirebaseProvider>
  );
}
