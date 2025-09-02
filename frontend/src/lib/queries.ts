import { gql } from '@apollo/client';
export const CHARACTER_FRAGMENT = gql`
  fragment CharacterInfo on Character {
    id
    name
    status
    species
    type
    gender
    origin {
      name
      url
    }
    location {
      name
      url
    }
    image
    episode
    url
    created
    isFavorite
    comments {
      id
      text
      createdAt
    }
  }
`;

export const GET_CHARACTERS = gql`
  ${CHARACTER_FRAGMENT}
  query GetCharacters(
    $page: Int
    $filters: CharacterFilters
    $sortBy: String
    $sortOrder: SortOrder
  ) {
    characters(
      page: $page
      filters: $filters
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      info {
        count
        pages
        next
        prev
      }
      results {
        ...CharacterInfo
      }
    }
  }
`;

export const GET_CHARACTER = gql`
  ${CHARACTER_FRAGMENT}
  query GetCharacter($id: ID!) {
    character(id: $id) {
      ...CharacterInfo
    }
  }
`;

export const GET_ALL_CHARACTERS = gql`
  ${CHARACTER_FRAGMENT}
  query GetAllCharacters(
    $filters: CharacterFilters
    $sortBy: String
    $sortOrder: SortOrder
  ) {
    getAllCharacters(
      filters: $filters
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      ...CharacterInfo
    }
  }
`;

export const GET_FAVORITE_CHARACTERS = gql`
  ${CHARACTER_FRAGMENT}
  query GetFavoriteCharacters {
    favoriteCharacters {
      ...CharacterInfo
    }
  }
`;

export const TOGGLE_FAVORITE = gql`
  mutation ToggleFavorite($characterId: ID!) {
    toggleFavorite(characterId: $characterId) {
      id
      isFavorite
    }
  }
`;

export const TOGGLE_FAVORITE_WITH_CACHE = gql`
  mutation ToggleFavorite($characterId: ID!) {
    toggleFavorite(characterId: $characterId) {
      ...CharacterInfo
    }
  }
  ${CHARACTER_FRAGMENT}
`;

export const ADD_COMMENT = gql`
  mutation AddComment($characterId: ID!, $text: String!) {
    addComment(characterId: $characterId, text: $text) {
      id
      text
      createdAt
    }
  }
`;

export const DELETE_COMMENT = gql`
  mutation DeleteComment($commentId: ID!) {
    deleteComment(commentId: $commentId)
  }
`;