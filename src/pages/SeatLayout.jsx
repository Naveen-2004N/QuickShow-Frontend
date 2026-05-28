import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import Loading from '../components/Loading';
import { ArrowRight, ClockIcon } from 'lucide-react';
import timeFormat from '../lib/timeFormat';
import BlurCircle from '../components/BlurCircle';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';
// JUGAD IMPORT: Import fallback data array directly to safeguard against empty timelines
import { dummyDateTimeData } from '../assets/assets';

const SeatLayout = () => {
  const { user, shows } = useAppContext();
  const { id, date } = useParams();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [show, setShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const navigate = useNavigate();

  // Matrix layout configurations for rows
  const topRows = ['A', 'B'];
  const leftGroupRows = ['C', 'D'];
  const rightGroupRows = ['E', 'F'];
  const bottomLeftRows = ['G', 'H', 'I'];
  const bottomRightRows = ['J', 'K', 'L'];

  // Load static movie show information from frontend context data array
  const fetchshow = () => {
    try {
      const currentShow = shows.find(item => item._id === id || item.id === id);
      if (currentShow) {
        setShow(currentShow);
        
        // JUGAD: Check if show has dynamic datetime, otherwise fallback to the hardcoded object matrix
        const scheduleSource = currentShow.datetime || dummyDateTimeData;
        
        if (scheduleSource) {
          const matchingKey = Object.keys(scheduleSource).find(
            (key) => String(key) === String(date)
          );
          
          if (matchingKey && scheduleSource[matchingKey]?.length > 0) {
            setSelectedTime(scheduleSource[matchingKey]);
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  // Load occupied seats directly out of localStorage for the selected showId timeline
  const getoccupiedSeats = () => {
    try {
      if (!selectedTime || !selectedTime.showId) return;
      const allBookings = JSON.parse(localStorage.getItem('movie_bookings')) || [];
      const localOccupied = [];
      
      allBookings.forEach(booking => {
        if (booking.showId === selectedTime.showId) {
          localOccupied.push(...booking.seats);
        }
      });
      setOccupiedSeats(localOccupied);
    } catch (error) {
      console.log(error);
    }
  }

  // Process checkout purely on the frontend by writing booking objects to browser storage
  const createBooking = () => {
    try {
      if (!user) {
        return toast.error('Please login to proceed');
      }

      if (!selectedTime || !selectedSeats.length) {
        return toast.error('Please select time and seat first');
      }

      const newTicketBooking = {
        _id: "BKID_" + Math.floor(100000 + Math.random() * 900000),
        showId: selectedTime.showId,
        movieTitle: show?.title || show?.originalTitle || "Movie Selection",
        image: show?.poster_path || show?.primaryImage || assets.logo,
        date: date,
        time: selectedTime.time,
        seats: selectedSeats,
        amount: selectedSeats.length * (show?.price || 150),
        bookingDate: Date.now()
      };

      const currentStoredBookings = JSON.parse(localStorage.getItem('movie_bookings')) || [];
      currentStoredBookings.push(newTicketBooking);
      localStorage.setItem('movie_bookings', JSON.stringify(currentStoredBookings));

      toast.success('Tickets booked successfully!');
      setSelectedSeats([]);
      navigate('/my-bookings');

    } catch (error) {
      console.log(error);
      toast.error('Failed to register the seat reservation instance.');
    }
  }

  useEffect(() => {
    fetchshow();
  }, [id, shows, date]);

  useEffect(() => {
    if (selectedTime) {
      getoccupiedSeats();
    }
  }, [selectedTime]);

  if (!show) {
    return <Loading />;
  }

  // JUGAD: Duplicate fallback lookups here for safety during DOM render passes
  const scheduleSource = show.datetime || dummyDateTimeData;
  const matchingDateKey = scheduleSource 
    ? Object.keys(scheduleSource).find((key) => String(key) === String(date)) 
    : null;
    
  const currentShowingsList = matchingDateKey ? scheduleSource[matchingDateKey] : [];

  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      return toast('Please select time first');
    }
    if (!selectedSeats.includes(seatId) && selectedSeats.length > 4) {
      return toast('You can only select 5 seats');
    }
    if (occupiedSeats.includes(seatId)) {
      return toast.error('Seat is already booked');
    }
    setSelectedSeats(prev => prev.includes(seatId) ? prev.filter(seat => seat !== seatId) : [...prev, seatId]);
  }

  const renderSeats = (row, count = 9) => {
    return (
      <div key={row} className='w-full flex justify-center mb-3'>
        <div className='grid grid-cols-9 gap-1 sm:gap-2 md:gap-3'>
          {Array.from({ length: count }, (_, i) => {
            const seatId = `${row}${i + 1}`;
            const isSelected = selectedSeats.includes(seatId);
            const isBooked = occupiedSeats.includes(seatId);
            return (
              <button
                key={seatId}
                disabled={isBooked}
                onClick={() => handleSeatClick(seatId)}
                className={`aspect-square rounded border text-xs md:text-sm font-medium transition cursor-pointer ${
                  isSelected 
                    ? 'bg-primary text-white scale-105 border-primary shadow-[0_0_10px_rgba(168,85,247,0.5)]' 
                    : isBooked
                    ? 'bg-zinc-800/40 text-zinc-600 opacity-20 border-zinc-800 cursor-not-allowed'
                    : 'bg-zinc-900/60 text-gray-300 border-zinc-700/60 hover:bg-primary/20 hover:border-primary/50'
                } w-8 h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 flex items-center justify-center`}
                title={seatId}
              >
                {seatId}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className='flex flex-col xl:flex-row px-6 md:px-16 lg:px-24 py-12 mt-24 md:pt-10 max-sm:mt-10 gap-10 min-h-screen bg-black text-white'>
      
      {/* Sidebar: Available Timings Container */}
      <div className='relative w-full xl:w-64 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 h-max xl:sticky xl:top-28'>
        <BlurCircle top='-40px' left='0px' />
        <p className='text-lg font-semibold text-white border-b border-zinc-800/60 pb-3 mb-4'>Available Timings</p>
        <div className='flex flex-row xl:flex-col gap-2 overflow-x-auto no-scrollbar xl:overflow-visible w-full'>
          {currentShowingsList && currentShowingsList.length > 0 ? (
            currentShowingsList.map((item) => (
              <div
                key={item.showId}
                onClick={() => setSelectedTime(item)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 shrink-0 select-none ${
                  selectedTime?.showId === item.showId
                    ? 'bg-primary text-white font-semibold shadow-md shadow-primary/20 scale-[1.02]'
                    : 'bg-zinc-900/80 text-gray-400 hover:bg-zinc-800/60 hover:text-white border border-zinc-800/50'
                }`}
              >
                <ClockIcon className='w-4 h-4 text-primary-light' />
                <p className='text-sm tracking-wide'>{timeFormat(item.time)}</p>
              </div>
            ))
          ) : (
            <p className='text-xs text-gray-400 py-2 font-medium px-2'>No scheduled times found for this date.</p>
          )}
        </div>
      </div>

      {/* Main Theater Seating Section Layout */}
      <div className='relative flex flex-1 flex-col items-center'>
        <BlurCircle bottom='-40px' right='0' />
        <h1 className='text-2xl md:text-3xl font-semibold mb-8 text-white tracking-wide'>Select your seat</h1>
        
        <div className='w-full max-w-xl mb-4 flex flex-col items-center opacity-80'>
          <img src={assets.screenImage} alt="Screen UI Display" className='w-full select-none' />
          <p className='text-xs font-semibold text-zinc-500 tracking-[0.3em] mt-2 uppercase'>Screen Side</p>
        </div>

        {/* Seating Layout Grid */}
        <div className='flex flex-col items-center mt-8 w-full select-none'>
          <div className='w-full mb-6'>{topRows.map((row) => renderSeats(row))}</div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 mt-2 w-full max-w-2xl'>
            <div className='flex flex-col items-center w-full'>
              {leftGroupRows.map((row) => renderSeats(row))}
            </div>
            <div className='flex flex-col items-center w-full'>
              {rightGroupRows.map((row) => renderSeats(row))}
            </div>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 mt-4 w-full max-w-2xl'>
            <div className='flex flex-col items-center w-full'>
              {bottomLeftRows.map((row) => renderSeats(row))}
            </div>
            <div className='flex flex-col items-center w-full'>
              {bottomRightRows.map((row) => renderSeats(row))}
            </div>
          </div>
        </div>

        <div className='flex justify-center mt-12 w-full'>
          <button 
            onClick={createBooking} 
            className='flex gap-2 px-10 py-3.5 text-base bg-primary text-white hover:bg-primary-dull rounded-full transition-all duration-300 font-medium cursor-pointer items-center shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-95'
          >
            Confirm Tickets 
            <ArrowRight className='w-4 h-4 transform group-hover:translate-x-1 transition-transform' />
          </button>
        </div>
      </div>

    </div>
  );
};

export default SeatLayout;