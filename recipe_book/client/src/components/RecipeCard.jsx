import { Link } from 'react-router-dom';
import { Heart, Clock, Utensils, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import api from '../services/api';

const RecipeCard = ({ recipe, isFavorite, onFavoriteToggle }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleFavoriteClick = async (e) => {
    e.preventDefault(); // Prevent navigating to recipe detail
    if (!user) return alert('Please login to save favorites!');
    
    setLoading(true);
    try {
      if (isFavorite) {
        await api.delete(`/users/favorite/${recipe._id}`);
      } else {
        await api.post(`/users/favorite/${recipe._id}`);
      }
      if (onFavoriteToggle) onFavoriteToggle(recipe._id, !isFavorite);
    } catch (error) {
      console.error('Failed to toggle favorite', error);
    } finally {
      setLoading(false);
    }
  };

  // Fallback image if none provided
  const imageUrl = recipe.imageUrl || 'https://images.unsplash.com/photo-1495195134817-a1a2807f9c61?q=80&w=1000&auto=format&fit=crop';

  return (
    <Link to={`/recipe/${recipe._id}`} className="block group">
      <div className="glass-card overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:-translate-y-1">
        
        {/* Image Container */}
        <div className="relative h-48 w-full overflow-hidden">
          <img 
            src={imageUrl} 
            alt={recipe.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Category Badge */}
          <div className="absolute top-3 left-3 bg-white/80 dark:bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-primary">
            {recipe.category}
          </div>

          {/* Type Badge (Veg/Non-veg) */}
          <div className="absolute top-3 right-3 flex space-x-2">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-md border ${recipe.type === 'veg' ? 'border-green-500' : 'border-red-500'}`}>
              <div className={`w-3 h-3 rounded-full ${recipe.type === 'veg' ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-primary transition-colors">
              {recipe.title}
            </h3>
            
            {/* Rating */}
            <div className="flex items-center text-yellow-500 ml-2">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm ml-1 text-gray-700 dark:text-gray-300 font-medium">
                {recipe.averageRating > 0 ? recipe.averageRating.toFixed(1) : 'New'}
              </span>
            </div>
          </div>

          <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-4">
            {recipe.description || 'A delicious recipe you must try!'}
          </p>

          <div className="flex justify-between items-center mt-auto border-t border-gray-200 dark:border-gray-700 pt-4">
            {/* Meta Info */}
            <div className="flex space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {recipe.prepTime}m
              </div>
              <div className="flex items-center">
                <Utensils className="w-4 h-4 mr-1" />
                {recipe.ingredients?.length || 0} items
              </div>
            </div>

            {/* Favorite Button */}
            <button 
              onClick={handleFavoriteClick}
              disabled={loading}
              className={`p-2 rounded-full transition-colors ${
                isFavorite 
                  ? 'bg-red-100 text-red-500 dark:bg-red-900/30' 
                  : 'bg-gray-100 text-gray-500 hover:text-red-500 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RecipeCard;
