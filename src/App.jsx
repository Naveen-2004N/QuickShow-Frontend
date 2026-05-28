import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Movies from './pages/Movies'
import Moviedetails from './pages/MovieDetails'
import SeatLayout from './pages/SeatLayout'
import MyBooking from './pages/MyBooking'
import Favourite from './pages/Favourite'
import Footer from './components/Footer'
import Loading from './components/Loading'
import { Toaster } from 'react-hot-toast'

const App = () => {
  return (
    <>
      <Toaster />
      <Navbar />
      
      <Routes>
        {/* Core User Frontend Routes */}
        <Route exact path="/" element={<Home />} />
        <Route exact path="/movies" element={<Movies />} />
        
        {/* FIXED: Added both structural paths to handle singular/plural navigations smoothly */}
        <Route exact path="/movie/:id" element={<Moviedetails />} />
        <Route exact path="/movies/:id" element={<Moviedetails />} />
        
        <Route exact path="/movies/:id/:date" element={<SeatLayout />} />
        <Route exact path="/my-bookings" element={<MyBooking />} />
        <Route exact path="/loading/:nextUrl" element={<Loading />} />
        <Route exact path="/favourites" element={<Favourite />} />
      </Routes>

      <Footer />
    </>
  )
}

export default App