import { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Loading from '../components/Loading';
import timeFormat from '../lib/timeFormat';
// FIXED IMPORT: Using named import syntax to precisely target the function export from your utility library file
import { dateFormat } from '../lib/dateFormat';

const MyBooking = () => {
  const { user } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const getBooking = () => {
    try {
      setLoading(true);
      // Pull tickets directly out of client storage instead of requesting from an unavailable server
      const localBookings = JSON.parse(localStorage.getItem('movie_bookings')) || [];
      
      // Sort bookings to show the newest tickets first
      const sortedBookings = localBookings.sort((a, b) => b.bookingDate - a.bookingDate);
      
      setBookings(sortedBookings);
    } catch (error) {
      console.error("Error reading localized storage matrix:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      getBooking();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className='text-white min-h-screen px-4 md:px-16 lg:px-24 py-12 mt-24 bg-black'>
      <h1 className='text-2xl md:text-3xl font-bold mb-8 border-b border-zinc-800 pb-4 tracking-wide'>
        My Bookings
      </h1>

      {bookings.length === 0 ? (
        <div className='flex flex-col items-center justify-center mt-20 gap-3'>
          <p className='text-zinc-500 text-lg font-medium'>No bookings found</p>
          <p className='text-zinc-600 text-sm'>Your reserved tickets will appear here once booked.</p>
        </div>
      ) : (
        <div className='flex flex-col gap-6 max-w-4xl mx-auto'>
          {bookings.map((booking) => (
            <div 
              key={booking._id} 
              className='flex flex-col sm:flex-row bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-lg hover:border-zinc-700/50 transition-all duration-300'
            >
              {/* Movie Poster Thumbnail */}
              <img 
                src={booking.image || '/fallback-image.jpg'} 
                alt="Movie Poster" 
                className='w-full sm:w-36 h-48 sm:h-auto object-cover bg-zinc-950'
                onError={(e) => { e.target.src = '/fallback-image.jpg'; }}
              />

              {/* Booking Pass Details */}
              <div className='p-6 flex-1 flex flex-col justify-between gap-4'>
                <div>
                  <div className='flex flex-wrap items-center justify-between gap-2 mb-1.5'>
                    <h2 className='text-xl font-bold text-white tracking-wide'>{booking.movieTitle}</h2>
                    <span className='text-[11px] font-mono font-bold bg-zinc-800 text-primary uppercase px-2.5 py-1 rounded-md border border-zinc-700/40 tracking-wider'>
                      {booking._id}
                    </span>
                  </div>
                  
                  <p className='text-sm text-zinc-400 font-medium mt-3'>
                    📅 Date: <span className='text-zinc-200 ml-1'>{dateFormat(booking.date)}</span>
                  </p>
                  <p className='text-sm text-zinc-400 font-medium mt-1.5'>
                    ⏰ Time: <span className='text-zinc-200 ml-1'>{timeFormat(booking.time)}</span>
                  </p>
                  <p className='text-sm text-zinc-400 font-medium mt-1.5 flex items-start flex-wrap gap-1'>
                    🎟️ Seats: 
                    <span className='flex gap-1 ml-1 flex-wrap'>
                      {booking.seats.map((seat) => (
                        <span key={seat} className='bg-primary/10 text-primary text-xs px-2 py-0.5 rounded border border-primary/20 font-bold'>
                          {seat}
                        </span>
                      ))}
                    </span>
                  </p>
                </div>

                {/* Total Price Status Indicator */}
                <div className='flex items-center justify-between border-t border-zinc-800/60 pt-4 mt-2'>
                  <div className='text-xs text-zinc-500 uppercase tracking-wider font-semibold'>
                    Total Amount Paid
                  </div>
                  <div className='text-lg font-bold text-primary'>
                    ₹{booking.amount}
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBooking;