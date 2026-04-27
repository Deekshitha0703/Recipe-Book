import { Link } from 'react-router-dom';
import { ChefHat, Heart, PlusCircle, Star } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col gap-16 pb-12 -mt-4 animate-[fadeIn_0.5s_ease-out]">
      {/* Hero Section */}
      <section className="relative w-full rounded-[2.5rem] overflow-hidden min-h-[80vh] flex items-center justify-center p-6 md:p-12 lg:p-16 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2000&auto=format&fit=crop" 
            alt="Delicious food background" 
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/50 to-[#2a1205]/60 backdrop-blur-[2px]"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 glass-card max-w-4xl w-full p-8 md:p-16 border-white/20 bg-black/30 backdrop-blur-xl text-center flex flex-col items-center">
          <div className="inline-block px-4 py-1.5 rounded-full glass mb-6 border-white/10 text-white/90 text-sm font-semibold uppercase tracking-widest">
            Welcome to
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-4 tracking-tight drop-shadow-md">
            NomNom<span className="text-[#FF7A00]">Hub</span>
          </h1>
          <p className="text-xl md:text-3xl text-[#FFE8C2] font-medium mb-6 italic drop-shadow-sm">
            "Where Every Bite Tells a Story"
          </p>
          <p className="text-[#F5F5F5] text-lg md:text-xl max-w-2xl mb-10 leading-relaxed font-light">
            Discover delicious recipes, save your favorites, and share your own culinary creations with the world.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <Link 
              to="/recipes" 
              className="bg-[#FF7A00] hover:bg-[#ff8f29] text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 shadow-[0_0_20px_rgba(255,122,0,0.4)] hover:shadow-[0_0_30px_rgba(255,122,0,0.6)] flex items-center justify-center gap-3 w-full sm:w-auto"
            >
              <span className="text-2xl">🍽️</span> Explore Recipes
            </Link>
            <Link 
              to="/add" 
              className="glass px-8 py-4 rounded-full font-bold text-lg text-white transition-all duration-300 transform hover:-translate-y-1 hover:scale-105 hover:bg-white/20 flex items-center justify-center gap-3 w-full sm:w-auto border-white/30"
            >
              <span className="text-2xl">➕</span> Add Recipe
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto w-full px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Everything You Need</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Your ultimate companion for all things culinary. Cook, share, and enjoy.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Feature 1 */}
          <div className="glass-card p-8 group hover:-translate-y-3 transition-all duration-300 hover:shadow-2xl hover:shadow-[#FF7A00]/20 cursor-default border-t border-l border-white/40 dark:border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-[#FF7A00]/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
              <ChefHat className="w-8 h-8 text-[#FF7A00]" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Explore Recipes</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Browse a wide variety of dishes from master chefs and home cooks alike.</p>
          </div>

          {/* Feature 2 */}
          <div className="glass-card p-8 group hover:-translate-y-3 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 cursor-default border-t border-l border-white/40 dark:border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
              <Heart className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Save Favorites</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Keep your favorite recipes in one place for quick and easy access anytime.</p>
          </div>

          {/* Feature 3 */}
          <div className="glass-card p-8 group hover:-translate-y-3 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20 cursor-default border-t border-l border-white/40 dark:border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
              <PlusCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Add Recipes</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Share your own cooking creations and family secrets with the world.</p>
          </div>

          {/* Feature 4 */}
          <div className="glass-card p-8 group hover:-translate-y-3 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20 cursor-default border-t border-l border-white/40 dark:border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Rate & Review</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Help others by rating recipes and sharing your experience in the kitchen.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
