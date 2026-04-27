import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import ImageUpload from '../components/ImageUpload';
import { Plus, Trash2 } from 'lucide-react';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts', 'Drinks', 'Healthy'];

const AddRecipe = () => {
  const { id } = useParams(); // If id exists, we are in edit mode
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ingredients: [''],
    steps: '',
    prepTime: '',
    category: 'Lunch',
    type: 'veg',
    imageUrl: '',
    nutrition: {
      calories: '',
      carbs: '',
      protein: '',
      fat: ''
    }
  });

  useEffect(() => {
    if (id) {
      // Fetch recipe data for editing
      const fetchRecipe = async () => {
        try {
          const res = await api.get(`/recipes/${id}`);
          const recipe = res.data;
          setFormData({
            title: recipe.title,
            description: recipe.description,
            ingredients: recipe.ingredients,
            steps: recipe.steps,
            prepTime: recipe.prepTime,
            category: recipe.category,
            type: recipe.type,
            imageUrl: recipe.imageUrl,
            nutrition: recipe.nutrition || { calories: '', carbs: '', protein: '', fat: '' }
          });
        } catch (err) {
          setError('Failed to load recipe details');
        }
      };
      fetchRecipe();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('nutrition.')) {
      const nutrient = name.split('.')[1];
      setFormData({
        ...formData,
        nutrition: { ...formData.nutrition, [nutrient]: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleIngredientChange = (index, value) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index] = value;
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const addIngredientField = () => {
    setFormData({ ...formData, ingredients: [...formData.ingredients, ''] });
  };

  const removeIngredientField = (index) => {
    const newIngredients = formData.ingredients.filter((_, i) => i !== index);
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Filter out empty ingredients
    const cleanedIngredients = formData.ingredients.filter(ing => ing.trim() !== '');
    
    if (cleanedIngredients.length === 0) {
      return setError('Please add at least one ingredient');
    }

    try {
      setLoading(true);
      setError('');
      
      const payload = { ...formData, ingredients: cleanedIngredients };

      if (id) {
        await api.put(`/recipes/${id}`, payload);
        navigate(`/recipe/${id}`);
      } else {
        await api.post('/recipes', payload);
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save recipe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="glass-card p-8 md:p-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">
          {id ? 'Edit Recipe' : 'Create New Recipe'}
        </h1>

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-8" role="alert">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Image Upload Section */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recipe Image <span className="text-gray-400 font-normal">(Optional)</span></label>
            <ImageUpload 
              imageUrl={formData.imageUrl}
              onImageUploaded={(url) => setFormData(prev => ({ ...prev, imageUrl: url }))}
              onImageRemoved={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Basic Info */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recipe Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="glass-input w-full px-4 py-3"
                  placeholder="e.g. Spicy Chicken Curry"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  className="glass-input w-full px-4 py-3 resize-none"
                  placeholder="A short description of your recipe..."
                />
              </div>

              <div className="flex space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Prep Time (mins) *</label>
                  <input
                    type="number"
                    name="prepTime"
                    required
                    min="1"
                    value={formData.prepTime}
                    onChange={handleChange}
                    className="glass-input w-full px-4 py-3"
                    placeholder="30"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="glass-input w-full px-4 py-3"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Dietary Type *</label>
                <div className="flex space-x-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="veg"
                      checked={formData.type === 'veg'}
                      onChange={handleChange}
                      className="text-green-500 focus:ring-green-500"
                    />
                    <span>Vegetarian</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="non-veg"
                      checked={formData.type === 'non-veg'}
                      onChange={handleChange}
                      className="text-red-500 focus:ring-red-500"
                    />
                    <span>Non-Vegetarian</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Ingredients & Steps */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Ingredients *</label>
                <div className="space-y-3">
                  {formData.ingredients.map((ingredient, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={ingredient}
                        onChange={(e) => handleIngredientChange(index, e.target.value)}
                        className="glass-input flex-1 px-4 py-2"
                        placeholder="e.g. 2 cups flour"
                        required={index === 0}
                      />
                      {formData.ingredients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeIngredientField(index)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addIngredientField}
                  className="mt-3 flex items-center text-sm text-primary hover:text-primary-dark font-medium"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Ingredient
                </button>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cooking Steps *</label>
                <textarea
                  name="steps"
                  required
                  rows="6"
                  value={formData.steps}
                  onChange={handleChange}
                  className="glass-input w-full px-4 py-3"
                  placeholder="1. Preheat oven...&#10;2. Mix dry ingredients...&#10;3. Bake for 30 minutes..."
                />
              </div>
            </div>
          </div>

          {/* Nutrition Info */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8 mt-8">
            <h3 className="text-lg font-bold mb-4">Nutritional Information (Optional)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Calories</label>
                <input type="number" name="nutrition.calories" value={formData.nutrition.calories} onChange={handleChange} className="glass-input w-full px-3 py-2" placeholder="kcal" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Carbs (g)</label>
                <input type="number" name="nutrition.carbs" value={formData.nutrition.carbs} onChange={handleChange} className="glass-input w-full px-3 py-2" placeholder="g" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Protein (g)</label>
                <input type="number" name="nutrition.protein" value={formData.nutrition.protein} onChange={handleChange} className="glass-input w-full px-3 py-2" placeholder="g" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 uppercase mb-1">Fat (g)</label>
                <input type="number" name="nutrition.fat" value={formData.nutrition.fat} onChange={handleChange} className="glass-input w-full px-3 py-2" placeholder="g" />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 mr-4 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="glass-button px-8 py-3 text-lg font-bold disabled:opacity-50"
            >
              {loading ? 'Saving...' : id ? 'Update Recipe' : 'Publish Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRecipe;
