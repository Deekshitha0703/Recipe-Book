import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { Filter, X } from 'lucide-react';

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts', 'Drinks', 'Healthy'];

const Explore = () => {
  const [searchParams] = useSearchParams();
  const initialSearchQuery = searchParams.get('search') || '';

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering states
  const [activeCategory, setActiveCategory] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState(''); // 'veg' or 'non-veg'
  const [timeFilter, setTimeFilter] = useState('');

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      let url = '/recipes';
      
      if (initialSearchQuery) {
        url = `/recipes/search?q=${initialSearchQuery}`;
      } else if (activeCategory !== 'All' || typeFilter || timeFilter) {
        const params = new URLSearchParams();
        if (activeCategory !== 'All') params.append('category', activeCategory);
        if (typeFilter) params.append('type', typeFilter);
        if (timeFilter) params.append('maxTime', timeFilter);
        url = `/recipes/filter?${params.toString()}`;
      }

      const response = await api.get(url);
      setRecipes(response.data);
    } catch (err) {
      console.error('Error fetching recipes:', err);
      setError('Failed to load recipes. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [initialSearchQuery, activeCategory, typeFilter, timeFilter]);

  const clearFilters = () => {
    setActiveCategory('All');
    setTypeFilter('');
    setTimeFilter('');
    setIsFilterOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 space-y-6 z-10">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight text-gray-900 dark:text-white">
            Discover Your Next <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-500">
              Culinary Masterpiece
            </span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-xl">
            Explore thousands of recipes from creators around the world. Filter by category, dietary preference, or cooking time to find exactly what you're craving.
          </p>
        </div>
        <div className="flex-1 w-full flex justify-center z-10 relative">
          <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-8 border-white/20 shadow-2xl relative animate-[float_6s_ease-in-out_infinite]">
            <img 
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop" 
              alt="Healthy Food Bowl" 
              className="w-full h-full object-cover"
            />
          </div>
          {/* Decorative circles */}
          <div className="absolute top-0 right-10 w-20 h-20 bg-primary/30 rounded-full blur-xl -z-10"></div>
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-yellow-400/20 rounded-full blur-xl -z-10"></div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar: Filters */}
        <div className={`md:w-64 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="glass-card p-6 sticky top-28">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Filter className="w-5 h-5" /> Filters
              </h2>
              {isFilterOpen && (
                <button onClick={() => setIsFilterOpen(false)} className="md:hidden text-gray-500">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Type Filter */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Dietary Type</h3>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={typeFilter === ''} onChange={() => setTypeFilter('')} className="text-primary focus:ring-primary" />
                    <span>All</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={typeFilter === 'veg'} onChange={() => setTypeFilter('veg')} className="text-green-500 focus:ring-green-500" />
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Vegetarian</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={typeFilter === 'non-veg'} onChange={() => setTypeFilter('non-veg')} className="text-red-500 focus:ring-red-500" />
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Non-Veg</span>
                  </label>
                </div>
              </div>

              {/* Time Filter */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Max Prep Time</h3>
                <input 
                  type="range" 
                  min="10" 
                  max="120" 
                  step="10"
                  value={timeFilter || 120} 
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>10m</span>
                  <span>{timeFilter ? `${timeFilter}m` : 'Any'}</span>
                  <span>120m+</span>
                </div>
              </div>

              {/* Clear Filters */}
              {(typeFilter || timeFilter || activeCategory !== 'All') && (
                <button 
                  onClick={clearFilters}
                  className="w-full py-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Area: Recipes Grid */}
        <div className="flex-1">
          
          {/* Categories Tab Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 hide-scrollbar">
            <button 
              className="md:hidden glass-button px-4 py-2 flex items-center gap-2 flex-shrink-0"
              onClick={() => setIsFilterOpen(true)}
            >
              <Filter className="w-4 h-4" /> Filter
            </button>
            
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 font-medium ${
                  activeCategory === category
                    ? 'bg-primary text-white shadow-lg'
                    : 'glass hover:bg-white/50 dark:hover:bg-black/50 text-gray-700 dark:text-gray-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {initialSearchQuery && (
            <div className="mb-6">
              <h2 className="text-xl font-medium">Search results for: <span className="font-bold text-primary">"{initialSearchQuery}"</span></h2>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="glass-card h-80 animate-pulse">
                  <div className="h-48 bg-gray-300 dark:bg-gray-700 w-full"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="glass-card p-8 text-center text-red-500">
              <p>{error}</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="glass p-12 text-center rounded-3xl">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="text-2xl font-bold mb-2">No recipes found</h3>
              <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters to find what you're looking for.</p>
              <button onClick={clearFilters} className="mt-6 text-primary hover:underline">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe._id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
