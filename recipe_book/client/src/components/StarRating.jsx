import { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, setRating, readonly = false, totalStars = 5 }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center space-x-1">
      {[...Array(totalStars)].map((_, index) => {
        const starValue = index + 1;
        
        return (
          <button
            type="button"
            key={index}
            disabled={readonly}
            className={`transition-colors focus:outline-none ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
            onClick={() => !readonly && setRating(starValue)}
            onMouseEnter={() => !readonly && setHover(starValue)}
            onMouseLeave={() => !readonly && setHover(0)}
          >
            <Star
              className={`w-6 h-6 transition-all ${
                starValue <= (hover || rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300 dark:text-gray-600'
              }`}
            />
          </button>
        );
      })}
      {rating > 0 && !readonly && (
        <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
          {rating} / {totalStars}
        </span>
      )}
    </div>
  );
};

export default StarRating;
