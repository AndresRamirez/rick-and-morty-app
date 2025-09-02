export interface Location {
  name: string;
  url: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
}

export interface Character {
  id: string;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: Location;
  location: Location;
  image: string;
  episode: string[];
  url: string;
  created: string;
  isFavorite: boolean;
  comments: Comment[];
}

export interface Info {
  count: number;
  pages: number;
  next: number | null;
  prev: number | null;
}

export interface CharacterResponse {
  info: Info;
  results: Character[];
}

export interface CharacterFilters {
  name?: string;
  status?: string;
  species?: string;
  gender?: string;
  origin?: string;
}

export type SortOrder = 'ASC' | 'DESC';

export interface GetCharactersVariables {
  page?: number;
  filters?: CharacterFilters;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface GetCharacterVariables {
  id: string;
}

export interface ToggleFavoriteVariables {
  characterId: string;
}

export interface AddCommentVariables {
  characterId: string;
  text: string;
}

export interface DeleteCommentVariables {
  commentId: string;
}