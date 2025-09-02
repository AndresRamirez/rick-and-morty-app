import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, User } from 'lucide-react';
import { Character } from '../types';

interface CharacterCardProps {
  character: Character;
  showFavoriteIcon?: boolean;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ 
  character, 
  showFavoriteIcon = false 
}) => {
  const [imageError, setImageError] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Alive':
        return 'bg-green-500';
      case 'Dead':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <Link
      to={`/character/${character.id}`}
      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
    >
      <div className="aspect-square relative">
        {!imageError ? (
          <img
            src={character.image}
            alt={character.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <User className="w-16 h-16 text-gray-400" />
          </div>
        )}
        {showFavoriteIcon && character.isFavorite && (
          <div className="absolute top-3 right-3">
            <div className="bg-red-600 text-white p-2 rounded-full shadow-lg" data-testid="favorite-icon">
              <Heart className="w-4 h-4 fill-current" />
            </div>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
          {character.name}
        </h3>
        <div className="space-y-1 text-sm text-gray-600">
          <p className="flex items-center">
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${getStatusColor(character.status)}`}></span>
            {character.status} - {character.species}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {character.origin.name}
          </p>
          {character.comments && character.comments.length > 0 && (
            <div className="flex items-center text-blue-600 mt-2">
              <MessageCircle className="w-3 h-3 mr-1" />
              <span className="text-xs">
                {character.comments.length} comment{character.comments.length !== 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default CharacterCard;