import { useState, useEffect } from 'react';
import BlurCircle from './BlurCircle';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const DateSelect = ({ datetime, id }) => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  // FIXED: Explicitly targeting the FIRST element string item inside the structural key array
  useEffect(() => {
    if (datetime && Object.keys(datetime).length > 0) {
      setSelected(Object.keys(datetime));
    }
  }, [datetime]);

  const onDateCheck = () => {
    if (!selected) {
      toast.error('Please choose a date');
    } else {
      // Navigates purely using a singular clean date token string segment matching your routes
      navigate(`/movies/${id}/${selected}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!datetime || Object.keys(datetime).length === 0) {
    return null; 
  }

  return (
    <div className="pt-24 px-4 sm:px-6 md:px-10 lg:px-16 xl:px-20">
      <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 sm:gap-10 p-6 sm:p-8 bg-primary/10 border border-primary/20 rounded-lg">
        <BlurCircle top="-50px" left="100px" />

        <div className="w-full text-white">
          <p className="text-lg font-semibold mb-8 max-md:text-center">Choose Date</p>
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
            <div className="flex gap-4 min-w-0 overflow-x-auto no-scrollbar max-md:gap-2 pb-2">
              {Object.keys(datetime).map((dateKey) => {
                const parsedDate = isNaN(dateKey) ? new Date(dateKey) : new Date(Number(dateKey));
                const isValidDate = !isNaN(parsedDate.getTime());

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => setSelected(dateKey)}
                    className={`flex flex-col items-center justify-center min-w-[64px] h-16 rounded-xl cursor-pointer transition-all duration-200 select-none
                      ${selected === dateKey
                        ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold scale-105'
                        : 'border border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:bg-primary/10 hover:border-primary/50'}`}
                  >
                    <span className="text-lg font-semibold">
                      {isValidDate ? parsedDate.getDate() : dateKey}
                    </span>
                    <span className="text-xs uppercase tracking-wider opacity-80">
                      {isValidDate ? parsedDate.toLocaleDateString('en-IN', { month: 'short' }) : 'Date'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          onClick={onDateCheck}
          className="mt-6 md:mt-8 px-8 py-3 bg-primary text-white hover:bg-primary-dull transition-all duration-300 rounded-full text-md font-medium w-40 cursor-pointer shadow-lg shadow-primary/20 active:scale-95 shrink-0"
        >
          Book Now
        </button>
      </div>
    </div>
  );
};

export default DateSelect;