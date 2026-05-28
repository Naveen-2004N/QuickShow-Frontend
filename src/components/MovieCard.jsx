import { StarIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import timeCalculate from '../lib/TimeCalculate';

const MovieCard = ({movie}) => {
    const navigate = useNavigate();
    
    if (!movie) return null;

    // Normalizing local fallback keys to handle mock storage formatting discrepancies
    const movieId = movie._id || movie.id;
    const movieTitle = movie.title || movie.originalTitle || "Untitled Movie";
    const moviePoster = movie.poster_path || movie.primaryImage || '/fallback-image.jpg';
    const movieRating = movie.vote_average || movie.averageRating || "N/A";
    const movieReleaseDate = movie.release_date || movie.releaseDate;
    
    // Process custom fallback logic for your array layout maps
    const genresArray = Array.isArray(movie.genres) 
      ? movie.genres.slice(0, 2).map((genre) => typeof genre === 'object' ? genre.name : genre)
      : [];

  return (
    <div className='flex flex-col justify-between p-3 bg-gray-800 rounded-2xl hover:-translate-y-1 transition duration-300 w-66 cursor-pointer' onClick={() => {navigate(`/movie/${movieId}`); scrollTo(0,0)}}>
      <img src={moviePoster} alt="Image" className='rounded-lg h-52 w-full object-cover cursor-pointer' onError={(e) => { e.target.src = '/fallback-image.jpg'; }} />
      <p className='font-semibold mt-2 truncate text-white'>{movieTitle}</p>
      <p className='text-sm text-gray-400 mt-2 truncate'>
        {movieReleaseDate ? new Date(movieReleaseDate).getFullYear() : '2025'} •  
        {genresArray.length > 0 ? genresArray.join(" | ") : "Movie"} • {movie.runtime ? timeCalculate(movie.runtime) : ''}
      </p>
      <div className="flex items-center justify-between mt-4 pb-3">
        <button className='px-4 py-2 text-xs bg-primary hover:bg-primary-dull text-white rounded-full transition font-medium cursor-pointer' onClick={(e) => { e.stopPropagation(); navigate(`/movie/${movieId}`); scrollTo(0,0) }}>Buy Tickets</button>
        <p className='flex items-center gap-1 mt-2 text-sm text-gray-400 pr-1'>
            <StarIcon className='h-4 w-4 text-primary fill-primary'/>
            {movieRating}
        </p>
      </div>
    </div>
  )
}

export default MovieCard;