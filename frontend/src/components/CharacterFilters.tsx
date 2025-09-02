import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { CharacterFilters as ICharacterFilters, SortOrder } from '../types';

interface CharacterFiltersProps {
  filters: ICharacterFilters;
  onFiltersChange: (filters: ICharacterFilters) => void;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  onClearFilters: () => void;
}

const CharacterFilters: React.FC<CharacterFiltersProps> = ({
  filters,
  onFiltersChange,
  sortBy,
  onSortChange,
  sortOrder,
  onSortOrderChange,
  onClearFilters
}) => {
  // Local states for debounce of name, species and origin
  const [localName, setLocalName] = useState(filters.name || '');
  const [localSpecies, setLocalSpecies] = useState(filters.species || '');
  const [localOrigin, setLocalOrigin] = useState(filters.origin || '');

  // Debounce for name
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({
        ...filters,
        name: localName || undefined
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [localName]);

  // Debounce for species
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({
        ...filters,
        species: localSpecies || undefined
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [localSpecies]);

  // Debounce for origin
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({
        ...filters,
        origin: localOrigin || undefined
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [localOrigin]);

  // Synchronize local states when external filters change
  useEffect(() => {
    setLocalName(filters.name || '');
  }, [filters.name]);

  useEffect(() => {
    setLocalSpecies(filters.species || '');
  }, [filters.species]);

  useEffect(() => {
    setLocalOrigin(filters.origin || '');
  }, [filters.origin]);

  const handleFilterChange = (key: keyof ICharacterFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value.trim() !== '');

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-900">Filters and Sorting</h2>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="ml-auto flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-4">
        {/* Search by name */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name..."
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Status filter */}
        <select
          value={filters.status || ''}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All statuses</option>
          <option value="alive">Alive</option>
          <option value="dead">Dead</option>
          <option value="unknown">Unknown</option>
        </select>

        {/* Species filter */}
        <input
          type="text"
          placeholder="Species..."
          value={localSpecies}
          onChange={(e) => setLocalSpecies(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        {/* Gender filter */}
        <select
          value={filters.gender || ''}
          onChange={(e) => handleFilterChange('gender', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All genders</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="genderless">Genderless</option>
          <option value="unknown">Unknown</option>
        </select>

        {/* Origin filter */}
        <input
          type="text"
          placeholder="Origin..."
          value={localOrigin}
          onChange={(e) => setLocalOrigin(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Sorting controls */}
      <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="name">Name</option>
            <option value="species">Species</option>
            <option value="status">Status</option>
            <option value="gender">Gender</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Order:</label>
          <select
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
            className="px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ASC">Ascending</option>
            <option value="DESC">Descending</option>
          </select>
        </div>


      </div>
    </div>
  );
};

export default CharacterFilters;