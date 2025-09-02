import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CharacterCard from '../CharacterCard';
import { Character } from '../../types';

const mockCharacter: Character = {
  id: '1',
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth (C-137)',
    url: 'https://rickandmortyapi.com/api/location/1'
  },
  location: {
    name: 'Citadel of Ricks',
    url: 'https://rickandmortyapi.com/api/location/3'
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: [],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
  comments: [{ id: '1', text: 'Great!', createdAt: '2023-01-01' }],
  isFavorite: true
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('CharacterCard', () => {
  it('renders character information', () => {
    renderWithRouter(<CharacterCard character={mockCharacter} />);
    
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Alive - Human')).toBeInTheDocument();
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
  });

  it('shows favorite icon when character is favorite', () => {
    renderWithRouter(<CharacterCard character={mockCharacter} showFavoriteIcon={true} />);
    
    expect(screen.getByTestId('favorite-icon')).toBeInTheDocument();
  });

  it('creates link to character detail page', () => {
    renderWithRouter(<CharacterCard character={mockCharacter} />);
    
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/character/1');
  });
});