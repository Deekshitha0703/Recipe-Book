import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Heart, User as UserIcon, LogOut, Menu, X, Sun, Moon } from 'lucide-react';
import { useState } from 'react';

const Navbar = ({ darkMode, toggleDarkMode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Pass the search query to the home page via URL params
      navigate(`/recipes?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <nav className="glass sticky top-4 z-50 rounded-2xl mx-4 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
              <span className="text-3xl">🍲</span> NomNom<span className="text-gray-800 dark:text-white">Hub</span>
            </Link>
          </div>

          {/* Center: Search (Desktop) */}
          <div className="hidden md:flex flex-1 justify-center px-8">
            {location.pathname !== '/' && (
              <form onSubmit={handleSearch} className="w-full max-w-lg relative">
                <div className="relative text-gray-600 dark:text-gray-300 focus-within:text-primary">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Search className="w-5 h-5" />
                  </span>
                  <input
                    type="search"
                    className="glass-input w-full py-2 pl-10 pr-4"
                    placeholder="Search recipes, ingredients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>
            )}
          </div>

          {/* Right: Actions (Desktop) */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/recipes" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors flex flex-col items-center">
                  <span className="text-sm font-medium mt-1">Explore</span>
                </Link>
                <Link to="/favorites" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors flex flex-col items-center">
                  <Heart className="w-5 h-5" />
                  <span className="text-xs mt-1">Saved</span>
                </Link>
                <Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors flex flex-col items-center">
                  <UserIcon className="w-5 h-5" />
                  <span className="text-xs mt-1">Profile</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="text-gray-600 dark:text-gray-300 hover:text-red-500 transition-colors flex flex-col items-center"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-xs mt-1">Logout</span>
                </button>
                <Link to="/add" className="glass-button px-4 py-2 text-sm font-medium">
                  + Add Recipe
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors font-medium">Home</Link>
                <Link to="/recipes" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors font-medium">Explore Recipes</Link>
                <Link to="/login" className="px-4 py-2 rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium">
                  Log in
                </Link>
                <Link to="/register" className="glass-button px-4 py-2 font-medium">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 dark:text-gray-300 hover:text-primary p-2"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/90 dark:bg-black/90 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 rounded-b-2xl">
          <div className="px-4 pt-2 pb-4 space-y-3">
            {location.pathname !== '/' && (
              <form onSubmit={handleSearch} className="mt-2 mb-4">
                <input
                  type="search"
                  className="glass-input w-full py-2 px-4"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
            )}

            {user ? (
              <div className="flex flex-col space-y-2">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Home</Link>
                <Link to="/favorites" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Favorites</Link>
                <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Dashboard</Link>
                <Link to="/add" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium text-primary hover:bg-primary/10 rounded-lg">+ Add Recipe</Link>
                <button onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} className="text-left px-3 py-2 text-base font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">Logout</button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Home</Link>
                <Link to="/recipes" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Explore Recipes</Link>
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Log in</Link>
                <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="px-3 py-2 text-base font-medium text-primary hover:bg-primary/10 rounded-lg">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
