import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';
import { PlusCircle, BookOpen, Settings } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setRecipes(res.data.recipes);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleFavoriteToggle = (id, isFav) => {
    // In dashboard, we don't necessarily remove the card if unfavorited,
    // but we might want to trigger a refresh or state update if needed.
    // For now, it's just handled by the RecipeCard itself.
  };

  return (
    <div className="max-w-7xl mx-auto py-8">
      
      {/* Profile Header */}
      <div className="glass-card p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20 shadow-xl bg-white dark:bg-gray-800">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-primary">
              {user?.displayName?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {user?.displayName}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{user?.email}</p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <div className="glass px-6 py-3 rounded-2xl flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-primary" />
              <span className="font-bold mr-1">{recipes.length}</span> Recipes Created
            </div>
            {/* Could add total likes received here if backend supported it */}
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <Link to="/add" className="glass-button px-6 py-3 flex items-center justify-center">
            <PlusCircle className="w-5 h-5 mr-2" /> New Recipe
          </Link>
        </div>
      </div>

      {/* My Recipes Section */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Recipes</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage the recipes you've published</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : recipes.length === 0 ? (
        <div className="glass p-12 text-center rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No recipes yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            You haven't created any recipes yet. Share your culinary secrets with the world!
          </p>
          <Link to="/add" className="glass-button px-6 py-3 inline-flex items-center">
            <PlusCircle className="w-5 h-5 mr-2" /> Create Your First Recipe
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {recipes.map((recipe) => (
            <RecipeCard 
              key={recipe._id} 
              recipe={recipe} 
              isFavorite={false} // Since these are owned by user, we'd need to fetch user's favorites list to know this
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
