import React from 'react';
import { useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, Users } from 'lucide-react';
import { GET_FAVORITE_CHARACTERS } from '../lib/queries';
import { Character } from '../types';
import CharacterCard from '../components/CharacterCard';

const Favorites: React.FC = () => {
  const { loading, error, data } = useQuery(GET_FAVORITE_CHARACTERS, {
    errorPolicy: 'all'
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading favorites...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading favorites</p>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  const favoriteCharacters: Character[] = data?.favoriteCharacters || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-600 fill-current" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Favorite Characters</h1>
                <p className="text-gray-600 mt-1">
                  {favoriteCharacters.length} favorite character{favoriteCharacters.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {favoriteCharacters.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-lg shadow-sm p-12 max-w-md mx-auto">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                You don't have any favorites yet
              </h3>
              <p className="text-gray-600 mb-6">
                Explore characters and mark your favorites by clicking the heart.
              </p>
              <Link
                to="/"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Explore Characters
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoriteCharacters.map((character: Character) => (
              <CharacterCard
                key={character.id}
                character={character}
                showFavoriteIcon={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;