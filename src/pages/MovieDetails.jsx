import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Heart, PlayCircleIcon, Star, ArrowRight } from 'lucide-react';
import timeCalculate from '../lib/TimeCalculate';
import BlurCircle from '../components/BlurCircle';
import DateSelect from '../components/DateSelect';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';
// Import the static data model fallback mapping structures for date configurations
import { dummyDateTimeData } from '../assets/assets';

const MovieDetails = () => {
  const { shows, user, fetchfavorites, favorites, setFavorites } = useAppContext();
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const navigate = useNavigate();

  const getMovie = () => {
    try {
      // Find the selected movie from our synchronized global context array
      const targetMovie = shows.find(item => item._id === id || item.id == id);
      
      if (targetMovie) {
        // Construct the expected state format matching your original view models
        setShow({
          movie: targetMovie,
          datetime: dummyDateTimeData // Fallback directly onto asset mock data mapping slots
        });
      } else {
        toast.error("Movie not found");
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getMovie();
  }, [id, shows]);

  const handleDate = () => {
    return toast('Please choose a date');
  };

  const handlefavorite = () => {
    try {
      if (!user) {
        return toast.error('Please login to proceed');
      }

      const savedFavorites = JSON.parse(localStorage.getItem('movie_favorites')) || [];
      const isAlreadyFav = savedFavorites.some(movie => movie._id === id);
      let updatedFavorites;

      if (!isAlreadyFav) {
        // Find the movie details block to save its row completely in localized storage
        const movieToFavorite = shows.find(item => item._id === id || item.id == id);
        if (movieToFavorite) {
          updatedFavorites = [...savedFavorites, movieToFavorite];
          toast.success('Added to favorites successfully');
        } else {
          return;
        }
      } else {
        updatedFavorites = savedFavorites.filter(movie => movie._id !== id);
        toast.success('Removed from favorites successfully');
      }

      // Synchronize changes up with state context and browser space
      localStorage.setItem('movie_favorites', JSON.stringify(updatedFavorites));
      setFavorites(updatedFavorites);
    } catch (error) {
      console.error(error);
    }
  };

  if (!show) {
    return <Loading />;
  }

  const { movie, datetime } = show;

  return show && (
    <div className='px-4 md:px-8 lg:px-16 xl:px-20 py-12 mt-28 max-md:mt-15 overflow-hidden'>
      <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
        <img
          src={movie.poster_path || movie.primaryImage}
          alt="Poster"
          className='rounded-xl w-[250px] h-[370px] md:w-[320px] md:h-[450px] object-cover shadow-lg'
          onError={(e) => { e.target.src = '/fallback-image.jpg'; }}
        />
        <div className="text-white relative flex flex-col gap-4 max-w-xl">
          <BlurCircle top="0px" left="50px" />
          <p className='text-xl uppercase text-primary font-medium'>
            {movie.original_language?.includes('en') ? 'English' : 'English'}
          </p>
          <h1 className='text-4xl font-bold leading-snug'>{movie.title || movie.originalTitle}</h1>
          <div className="flex items-center gap-2">
            <Star className='fill-primary text-primary w-5 h-5' />
            <p className='text-md text-gray-200'>
              {movie.vote_average || movie.averageRating ? (movie.vote_average || movie.averageRating) : ''} User Rating
            </p>
          </div>
          <p className='text-gray-300 text-sm md:text-base leading-relaxed'>
            {movie.overview || movie.description}
          </p>
          <p className='text-sm text-gray-100 font-medium'>
            {movie.runtime ? timeCalculate(movie.runtime) : ''} • {movie.genres?.map((genre) => genre.name || genre).join(', ')} • {movie.release_date || movie.releaseDate ? new Date(movie.release_date || movie.releaseDate).getFullYear() : ''}
          </p>
          <div className="flex flex-wrap gap-4 mt-4 max-md:gap-2">
            <a href={movie.trailer || "https://www.youtube.com"} target="_blank" rel="noreferrer" className="flex items-center px-5 py-2 bg-gray-700 hover:bg-gray-800 transition rounded-lg text-sm font-medium max-md:px-3">
              <PlayCircleIcon className="w-5 h-5 mr-2" />
              Watch Trailer
            </a>
            <a href="#cast" onClick={handleDate} className="px-6 pt-3 bg-primary hover:bg-primary-dull transition rounded-lg text-sm font-medium max-md:px-4">
              Buy Tickets
            </a>
            <button className="p-3 bg-gray-600 rounded-full cursor-pointer border-none text-white" onClick={handlefavorite}>
              <Heart className={`w-5 h-5 ${favorites.some(m => m._id === id) ? 'text-primary fill-primary' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <p className='text-gray-300 font-medium text-lg mt-24 mb-4 max-md:text-base max-md:mt-15'>Movie Cast</p>
      <div id="cast" className='overflow-x-auto no-scrollbar'>
        <div className="flex items-center gap-5 w-max px-1 pb-2">
          {movie.casts && movie.casts.slice(0, 12).map((cast, index) => (
            <div key={index} className="flex flex-col items-center text-center min-w-[80px]">
              <img
                src={cast.profile_path || cast.primaryImage || 'no-cast.jpg'}
                alt={cast.name}
                className='rounded-full h-20 w-20 md:h-24 md:w-24 object-cover'
              />
              <p className='text-xs md:text-sm text-white mt-2 font-medium truncate w-20'>{cast.name || cast.fullName}</p>
            </div>
          ))}
        </div>
      </div>

      <DateSelect datetime={datetime} id={id} />
      
      <div className='px-6 md:px-8 lg:px-16 xl:px-20 overflow-hidden py-10 max-md:py-0'>
        <div className="relative flex items-center justify-between pt-20 pb-5 pl-10 text-lg max-md:pl-0">
          <BlurCircle top='0' right='-40px' />
          <p className='text-gray-300 font-medium max-md:text-sm text-lg'>You May Also Like</p>
          <button onClick={() => { navigate('/movies') }} className='group flex items-center gap-2 pr-20 max-md:pr-0 text-sm max-md:text-sm text-gray-300 cursor-pointer'>
            View All
            <ArrowRight className='w-4 h-4 group-hover:translate-x-0.5 transition' />
          </button>
        </div>
        <div className='flex flex-wrap max-sm:justify-center gap-8 mt-8'>
          {shows
            ?.filter((s) => s && s._id && s._id !== id).slice(0, 4).map((showItem) => {
              return <MovieCard key={showItem._id} movie={showItem} />
            })}
        </div>
        <div className='flex justify-center mt-10 max-md:mt-0'>
          <button onClick={() => { window.scrollTo(0, 0); navigate('/movies') }} className='px-10 py-3 text-md bg-primary hover:bg-primary-dull rounded-full transition font-medium cursor-pointer max-md:px-5 max-md:text-sm my-5'>
            Show more
          </button>
        </div>
      </div>
    </div>
  )
}

export default MovieDetails;