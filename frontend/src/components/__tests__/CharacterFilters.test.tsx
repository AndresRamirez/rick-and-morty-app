import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CharacterFilters from '../CharacterFilters';
import { CharacterFilters as CharacterFiltersType } from '../../types';

const mockFilters: CharacterFiltersType = {
  name: '',
  status: '',
  species: '',
  gender: '',
  origin: ''
};

const mockOnFiltersChange = vi.fn();
const mockOnSortChange = vi.fn();
const mockOnSortOrderChange = vi.fn();
const mockOnClearFilters = vi.fn();

describe('CharacterFilters', () => {

  it('renders filter elements', () => {
    render(
      <CharacterFilters
        filters={mockFilters}
        onFiltersChange={mockOnFiltersChange}
        sortBy="name"
        sortOrder="asc"
        onSortChange={mockOnSortChange}
        onSortOrderChange={mockOnSortOrderChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.getByPlaceholderText('Search by name...')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All statuses')).toBeInTheDocument();
  });

  it('calls onFiltersChange when status changes', () => {
    render(
      <CharacterFilters
        filters={mockFilters}
        onFiltersChange={mockOnFiltersChange}
        sortBy="name"
        sortOrder="asc"
        onSortChange={mockOnSortChange}
        onSortOrderChange={mockOnSortOrderChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const statusSelect = screen.getByDisplayValue('All statuses');
    fireEvent.change(statusSelect, { target: { value: 'alive' } });

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...mockFilters,
      status: 'alive'
    });
  });

  it('calls onClearFilters when clear button is clicked', () => {
    render(
      <CharacterFilters
        filters={{ ...mockFilters, name: 'Rick' }}
        onFiltersChange={mockOnFiltersChange}
        sortBy="name"
        sortOrder="asc"
        onSortChange={mockOnSortChange}
        onSortOrderChange={mockOnSortOrderChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    const clearButton = screen.getByText('Clear filters');
    fireEvent.click(clearButton);

    expect(mockOnClearFilters).toHaveBeenCalled();
  });


});