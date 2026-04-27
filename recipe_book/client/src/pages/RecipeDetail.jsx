import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import { Clock, Utensils, Heart, Edit, Trash2, ArrowLeft, User as UserIcon } from 'lucide-react';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [userRating, setUserRating] = useState(0);

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      try {
        const [recipeRes, profileRes] = await Promise.all([
          api.get(`/recipes/${id}`),
          user ? api.get('/users/profile') : Promise.resolve({ data: { user: { favorites: [] } } })
        ]);
        
        setRecipe(recipeRes.data);
        
        if (user) {
          // Check if it's a favorite
          const favorites = profileRes.data.user.favorites;
          setIsFavorite(favorites.includes(id));

          // Check if user has rated it
          const rating = recipeRes.data.ratings.find(r => r.userId._id === user._id);
          if (rating) {
            setUserRating(rating.value);
          }
        }
      } catch (err) {
        console.error(err);
        setError('Recipe not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeDetails();
  }, [id, user]);

  const toggleFavorite = async () => {
    if (!user) return navigate('/login');
    try {
      if (isFavorite) {
        await api.delete(`/users/favorite/${id}`);
      } else {
        await api.post(`/users/favorite/${id}`);
      }
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.error('Failed to toggle favorite', err);
    }
  };

  const handleRate = async (value) => {
    if (!user) return navigate('/login');
    try {
      setUserRating(value);
      const res = await api.post(`/recipes/rate/${id}`, { value });
      setRecipe({ ...recipe, averageRating: res.data.averageRating, ratings: res.data.ratings });
    } catch (err) {
      console.error('Failed to rate', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      try {
        await api.delete(`/recipes/${id}`);
        navigate('/dashboard');
      } catch (err) {
        console.error('Failed to delete', err);
        alert('Failed to delete recipe');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="glass-card p-12 text-center">
        <h2 className="text-2xl font-bold text-red-500 mb-4">{error}</h2>
        <Link to="/" className="text-primary hover:underline flex items-center justify-center">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </Link>
      </div>
    );
  }

  const isOwner = user && recipe.owner._id === user._id;
  const imageUrl = recipe.imageUrl || 'https://images.unsplash.com/photo-1495195134817-a1a2807f9c61?q=80&w=1000&auto=format&fit=crop';

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <Link to="/" className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Recipes
      </Link>

      {/* Hero Section */}
      <div className="glass-card overflow-hidden mb-12">
        <div className="flex flex-col lg:flex-row">
          {/* Image */}
          <div className="lg:w-1/2 relative h-64 lg:h-auto min-h-[400px]">
            <img src={imageUrl} alt={recipe.title} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute top-4 left-4 bg-white/80 dark:bg-black/80 backdrop-blur-md px-4 py-2 rounded-full text-sm font-semibold text-primary">
              {recipe.category}
            </div>
            <div className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-md border-2 ${recipe.type === 'veg' ? 'border-green-500' : 'border-red-500'}`}>
              <div className={`w-4 h-4 rounded-full ${recipe.type === 'veg' ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </div>
          </div>

          {/* Details */}
          <div className="lg:w-1/2 p-8 md:p-12 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
                {recipe.title}
              </h1>
              
              <div className="flex space-x-2 ml-4">
                <button 
                  onClick={toggleFavorite}
                  className={`p-3 rounded-full transition-colors shadow-sm ${
                    isFavorite ? 'bg-red-100 text-red-500 dark:bg-red-900/30' : 'bg-gray-100 text-gray-500 hover:text-red-500 dark:bg-gray-800'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 flex-grow">
              {recipe.description}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="flex items-center p-4 rounded-2xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-100 dark:border-gray-700">
                <div className="p-3 bg-primary/10 rounded-full mr-4 text-primary">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Prep Time</p>
                  <p className="font-bold text-gray-900 dark:text-white">{recipe.prepTime} mins</p>
                </div>
              </div>
              <div className="flex items-center p-4 rounded-2xl bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-100 dark:border-gray-700">
                <div className="p-3 bg-yellow-400/10 rounded-full mr-4 text-yellow-500">
                  <Star className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Rating ({recipe.ratings?.length || 0})</p>
                  <p className="font-bold text-gray-900 dark:text-white">{recipe.averageRating > 0 ? recipe.averageRating.toFixed(1) : 'New'}</p>
                </div>
              </div>
            </div>

            {/* Author & Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                {recipe.owner.photoURL ? (
                  <img src={recipe.owner.photoURL} alt={recipe.owner.displayName} className="w-10 h-10 rounded-full mr-3 border-2 border-primary/20" />
                ) : (
                  <div className="w-10 h-10 rounded-full mr-3 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-gray-500" />
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Recipe by</p>
                  <p className="font-bold text-gray-900 dark:text-white">{recipe.owner.displayName}</p>
                </div>
              </div>

              {isOwner && (
                <div className="flex space-x-3">
                  <Link to={`/edit/${recipe._id}`} className="flex items-center px-4 py-2 bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 rounded-xl transition-colors font-medium">
                    <Edit className="w-4 h-4 mr-2" /> Edit Recipe
                  </Link>
                  <button onClick={handleDelete} className="flex items-center px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 rounded-xl transition-colors font-medium">
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Ingredients & Nutrition */}
        <div className="lg:w-1/3 space-y-8">
          {/* Ingredients */}
          <div className="glass-card p-8">
            <h3 className="text-2xl font-bold mb-6 flex items-center">
              <Utensils className="w-6 h-6 mr-2 text-primary" /> Ingredients
            </h3>
            <ul className="space-y-4">
              {recipe.ingredients.map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="w-2 h-2 mt-2 mr-3 rounded-full bg-primary flex-shrink-0"></span>
                  <span className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Nutrition Facts */}
          {(recipe.nutrition?.calories > 0 || recipe.nutrition?.protein > 0) && (
            <div className="glass-card p-8 bg-gradient-to-br from-primary/5 to-yellow-400/5">
              <h3 className="text-xl font-bold mb-6">Nutrition Facts</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/60 dark:bg-black/40 backdrop-blur-sm p-4 rounded-2xl text-center">
                  <p className="text-3xl font-black text-gray-900 dark:text-white mb-1">{recipe.nutrition.calories || 0}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Calories</p>
                </div>
                <div className="bg-white/60 dark:bg-black/40 backdrop-blur-sm p-4 rounded-2xl text-center">
                  <p className="text-3xl font-black text-gray-900 dark:text-white mb-1">{recipe.nutrition.protein || 0}g</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Protein</p>
                </div>
                <div className="bg-white/60 dark:bg-black/40 backdrop-blur-sm p-4 rounded-2xl text-center">
                  <p className="text-3xl font-black text-gray-900 dark:text-white mb-1">{recipe.nutrition.carbs || 0}g</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Carbs</p>
                </div>
                <div className="bg-white/60 dark:bg-black/40 backdrop-blur-sm p-4 rounded-2xl text-center">
                  <p className="text-3xl font-black text-gray-900 dark:text-white mb-1">{recipe.nutrition.fat || 0}g</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Fat</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Instructions */}
        <div className="lg:w-2/3">
          <div className="glass-card p-8 md:p-12">
            <h3 className="text-2xl font-bold mb-8">Cooking Instructions</h3>
            <div className="prose prose-lg dark:prose-invert max-w-none">
              {/* Simple split by newlines for formatting steps */}
              {recipe.steps.split('\n').filter(step => step.trim() !== '').map((step, index) => (
                <div key={index} className="flex mb-8">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg mr-4 mt-1">
                    {index + 1}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg pt-2">
                    {/* Remove manual numbering if user included it (e.g. "1. Do this") */}
                    {step.replace(/^\d+[\.\)]\s*/, '')}
                  </p>
                </div>
              ))}
            </div>

            {/* Rate this recipe */}
            {!isOwner && user && (
              <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700 flex flex-col items-center">
                <h4 className="text-lg font-bold mb-4">Rate this recipe</h4>
                <StarRating rating={userRating} setRating={handleRate} totalStars={5} />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default RecipeDetail;
