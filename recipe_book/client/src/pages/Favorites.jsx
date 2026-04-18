import { useState, useEffect } from 'react';
import api from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { Heart } from 'lucide-react';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await api.get('/users/favorites');
        setFavorites(res.data);
      } catch (err) {
        console.error('Failed to fetch favorites', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  const handleFavoriteToggle = (id, isFav) => {
    if (!isFav) {
      // If unfavorited, remove it from the list immediately for UI responsiveness
      setFavorites(favorites.filter(recipe => recipe._id !== id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="mb-10 flex items-center">
        <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-2xl mr-4">
          <Heart className="w-8 h-8 text-red-500 fill-current" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Saved Recipes</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Your personal collection of favorite dishes</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card h-80 animate-pulse">
              <div className="h-48 bg-gray-300 dark:bg-gray-700 w-full"></div>
            </div>
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="glass p-16 text-center rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
          <Heart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">No favorites yet</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Start exploring recipes and click the heart icon to save them here for easy access later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((recipe) => (
            <RecipeCard 
              key={recipe._id} 
              recipe={recipe} 
              isFavorite={true}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
