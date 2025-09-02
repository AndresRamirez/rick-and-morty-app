const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type Character {
    id: ID!
    name: String!
    status: String!
    species: String!
    type: String
    gender: String!
    origin: Location!
    location: Location!
    image: String!
    episode: [String!]!
    url: String!
    created: String!
    isFavorite: Boolean
    comments: [Comment!]!
  }

  type Location {
    name: String!
    url: String!
  }

  type Comment {
    id: ID!
    characterId: ID!
    text: String!
    createdAt: String!
  }

  type Info {
    count: Int!
    pages: Int!
    next: String
    prev: String
  }

  type CharacterResponse {
    info: Info!
    results: [Character!]!
  }

  enum SortOrder {
    ASC
    DESC
  }

  input CharacterFilters {
    name: String
    status: String
    species: String
    gender: String
    origin: String
  }

  type Query {
    characters(
      page: Int
      filters: CharacterFilters
      sortBy: String
      sortOrder: SortOrder
    ): CharacterResponse!
    
    getAllCharacters(
      filters: CharacterFilters
      sortBy: String
      sortOrder: SortOrder
    ): [Character!]!
    
    character(id: ID!): Character
    
    favoriteCharacters: [Character!]!
  }

  type Mutation {
    toggleFavorite(characterId: ID!): Character!
    
    addComment(characterId: ID!, text: String!): Comment!
    
    deleteComment(commentId: ID!): Boolean!
  }
`;

module.exports = { typeDefs };