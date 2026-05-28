import { createContext, useContext, useState, useEffect } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth, useUser } from '@clerk/clerk-react';
import { dummyShowsData as localMovies } from "../assets/assets";

const AppContext = createContext();

export const AppProvider = (props) => {
     const [isAdmin, setisAdmin] = useState(false);
     const [shows, setShows] = useState(localMovies);
     const [favorites, setFavorites] = useState([]);

     const { user } = useUser();
     const { getToken } = useAuth();
     const location = useLocation();
     const navigate = useNavigate();

     const fetchisAdmin = async() => {
        try {
            if (!isAdmin && location.pathname.startsWith('/admin')) {
                navigate('/');
                toast.error('You are not authorized to access admin panel');
            }
        } catch (error) {
            console.log(error);
        }
     }

     const fetchshows = () => {
        try {
            setShows(localMovies);
        } catch (error) {
            console.log(error);
        }
     }

     const fetchfavorites = async() => {
        try {
            const savedFavorites = JSON.parse(localStorage.getItem('movie_favorites')) || [];
            setFavorites(savedFavorites);
        } catch (error) {
            console.log(error);
        }
     }
    
     useEffect(() => {
         if (user) {
            fetchisAdmin();
            fetchfavorites();
         }
     }, [user])

     useEffect(() => {
        fetchshows();
     }, [])

     useEffect(() => {
          if (favorites.length > 0 || localStorage.getItem('movie_favorites')) {
              localStorage.setItem('movie_favorites', JSON.stringify(favorites));
          }
     }, [favorites])

    return <AppContext.Provider value = {{user, navigate, isAdmin, fetchisAdmin, getToken, fetchfavorites, favorites, setFavorites, shows}}>
        {props.children}
    </AppContext.Provider>
}

export const useAppContext = () => useContext(AppContext);