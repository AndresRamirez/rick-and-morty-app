import React, { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { Heart, Users, ChevronDown } from 'lucide-react';
import { GET_ALL_CHARACTERS } from '../lib/queries';
import { Character, CharacterFilters as ICharacterFilters, SortOrder } from '../types';
import CharacterCard from '../components/CharacterCard';
import CharacterFilters from '../components/CharacterFilters';

const CharacterList: React.FC = () => {
  const [filters, setFilters] = useState<ICharacterFilters>({});
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('ASC');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);

  // Remove sorting from GraphQL variables - we'll sort locally
  const variables = {
    filters
  };

  const { loading, error, data } = useQuery(
    GET_ALL_CHARACTERS,
    {
      variables,
      errorPolicy: 'all'
    }
  );

  // Apply local filtering, sorting, and get visible characters - moved before conditional returns
  const { filteredCharacters, visibleCharacters } = useMemo(() => {
    const allCharacters = data?.getAllCharacters || [];
    
    // Apply local filtering
    const filtered = (data?.getAllCharacters || []).filter((character: Character) => {
      if (filters.name && !(character.name || '').toLowerCase().includes(filters.name.toLowerCase())) {
        return false;
      }
      if (filters.species && !(character.species || '').toLowerCase().includes(filters.species.toLowerCase())) {
        return false;
      }
      if (filters.status && character.status.toLowerCase() !== filters.status.toLowerCase()) {
        return false;
      }
      if (filters.gender && character.gender.toLowerCase() !== filters.gender.toLowerCase()) {
        return false;
      }
      if (filters.origin && !(character.origin?.name || '').toLowerCase().includes(filters.origin.toLowerCase())) {
        return false;
      }
      return true;
    });
    
    // Apply local sorting to filtered results
    const sorted = [...filtered].sort((a: Character, b: Character) => {
      let aValue: string | number;
      let bValue: string | number;
      
      switch (sortBy) {
        case 'name':
          aValue = (a.name || '').toLowerCase();
          bValue = (b.name || '').toLowerCase();
          break;
        case 'species':
          aValue = (a.species || '').toLowerCase();
          bValue = (b.species || '').toLowerCase();
          break;
        case 'status':
          aValue = (a.status || '').toLowerCase();
          bValue = (b.status || '').toLowerCase();
          break;
        case 'gender':
          aValue = (a.gender || '').toLowerCase();
          bValue = (b.gender || '').toLowerCase();
          break;
        default:
          aValue = (a.name || '').toLowerCase();
          bValue = (b.name || '').toLowerCase();
      }
      
      if (aValue < bValue) {
        return sortOrder === 'ASC' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortOrder === 'ASC' ? 1 : -1;
      }
      return 0;
    });
    
    // Get visible characters (first visibleCount items)
    const visible = sorted.slice(0, visibleCount);
    
    return {
      filteredCharacters: sorted,
      visibleCharacters: visible
    };
  }, [data?.getAllCharacters, filters, sortBy, sortOrder, visibleCount]);

  const handleFiltersChange = (newFilters: ICharacterFilters) => {
    setFilters(newFilters);
    setVisibleCount(20); // Reset visible count when filters change
  };

  const handleSortChange = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const clearFilters = () => {
    setFilters({});
    setVisibleCount(20);
  };

  const handleShowMore = () => {
    setVisibleCount(prev => prev + 20);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading characters...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading characters</p>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Rick & Morty</h1>
              <p className="text-gray-600 mt-1">Explore all characters</p>
            </div>
            <Link
              to="/favorites"
              className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Heart className="w-4 h-4 mr-2" />
              Favorites
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <CharacterFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          onClearFilters={clearFilters}
        />



        {/* Results Info */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {visibleCharacters.length} of {filteredCharacters.length} characters
            {filteredCharacters.length !== (data?.getAllCharacters?.length || 0) && 
              ` (filtered from ${data?.getAllCharacters?.length || 0} total)`
            }
          </p>
        </div>

        {/* Characters Grid */}
        {visibleCharacters.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-lg shadow-sm p-12 max-w-md mx-auto">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No characters found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting the search filters.
              </p>
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {visibleCharacters.map((character: Character) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  showFavoriteIcon={true}
                />
              ))}
            </div>
            
            {/* Show More Button */}
            {visibleCharacters.length < filteredCharacters.length && (
              <div className="text-center mb-8">
                <button
                  onClick={handleShowMore}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <ChevronDown className="w-4 h-4 mr-2" />
                  Show More ({filteredCharacters.length - visibleCharacters.length} remaining)
                </button>
              </div>
            )}
          </>
        )}


      </div>
    </div>
  );
};

export default CharacterList;