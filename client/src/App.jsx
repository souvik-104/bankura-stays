import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ListHotelModal from './components/ListHotelModal';
import HomePage from './pages/HomePage';
import HotelsPage from './pages/HotelsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import DestinationsPage from './pages/DestinationsPage';
import BookingsPage from './pages/BookingsPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [listHotelOpen, setListHotelOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1F1A17]">
      <ScrollToTop />
      <Navbar onOpenListHotel={() => setListHotelOpen(true)} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={<HomePage onOpenListHotel={() => setListHotelOpen(true)} />}
          />
          <Route path="/hotels" element={<HotelsPage />} />
          <Route path="/hotels/:slug" element={<HotelDetailPage />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <Footer onOpenListHotel={() => setListHotelOpen(true)} />
      <ListHotelModal open={listHotelOpen} onClose={() => setListHotelOpen(false)} />
    </div>
  );
}
