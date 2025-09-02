# GraphQL API

**Endpoint**: `http://localhost:4000/graphql`

## Types

```graphql
type Character {
  id: ID!
  name: String!
  status: String!           # "Alive", "Dead", "unknown"
  species: String!
  gender: String!
  origin: Location!
  location: Location!
  image: String!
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

type CharacterResponse {
  info: Info!
  results: [Character!]!
}

input CharacterFilters {
  name: String
  status: String
  species: String
  gender: String
}
```

## Queries

```graphql
# Get paginated characters
characters(page: Int, filters: CharacterFilters): CharacterResponse!

# Get single character
character(id: ID!): Character

# Get all favorite characters
favoriteCharacters: [Character!]!
```

## Mutations

```graphql
# Toggle favorite status
toggleFavorite(characterId: ID!): Character!

# Add comment
addComment(characterId: ID!, text: String!): Comment!

# Delete comment
deleteComment(commentId: ID!): Boolean!
```

## Examples

```graphql
# Get characters with filters
query {
  characters(filters: { status: "Alive" }) {
    results {
      id
      name
      image
      isFavorite
    }
  }
}

# Add to favorites
mutation {
  toggleFavorite(characterId: "1") {
    id
    isFavorite
  }
}

# Add comment
mutation {
  addComment(characterId: "1", text: "Great character!") {
    id
    text
  }
}
```