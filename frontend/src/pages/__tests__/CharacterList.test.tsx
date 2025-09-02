import React from 'react';
import { render, screen } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { BrowserRouter } from 'react-router-dom';
import CharacterList from '../CharacterList';
import { GET_ALL_CHARACTERS } from '../../lib/queries';

const mocks = [
  {
    request: {
      query: GET_ALL_CHARACTERS,
    },
    result: {
      data: {
        getAllCharacters: [],
      },
    },
  },
];

describe('CharacterList', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BrowserRouter>
          <CharacterList />
        </BrowserRouter>
      </MockedProvider>
    );
    
    expect(container).toBeTruthy();
  });

  it('shows loading state initially', () => {
    render(
      <MockedProvider mocks={[]} addTypename={false}>
        <BrowserRouter>
          <CharacterList />
        </BrowserRouter>
      </MockedProvider>
    );
    
    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });

  it('renders component successfully', () => {
    const { container } = render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <BrowserRouter>
          <CharacterList />
        </BrowserRouter>
      </MockedProvider>
    );
    
    expect(container.firstChild).toBeTruthy();
  });
});