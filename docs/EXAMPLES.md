# API Examples

## Basic Queries

```javascript
// Get characters
const GET_CHARACTERS = gql`
  query {
    characters {
      results {
        id
        name
        image
        status
      }
    }
  }
`;

// Get single character
const GET_CHARACTER = gql`
  query GetCharacter($id: ID!) {
    character(id: $id) {
      id
      name
      image
      status
      species
      comments {
        id
        text
      }
    }
  }
`;
```

## Mutations

```javascript
// Toggle favorite
const TOGGLE_FAVORITE = gql`
  mutation ToggleFavorite($characterId: ID!) {
    toggleFavorite(characterId: $characterId) {
      id
      isFavorite
    }
  }
`;

// Add comment
const ADD_COMMENT = gql`
  mutation AddComment($characterId: ID!, $text: String!) {
    addComment(characterId: $characterId, text: $text) {
      id
      text
    }
  }
`;
```

## Usage with Apollo Client

```javascript
import { ApolloClient, InMemoryCache } from '@apollo/client';

const client = new ApolloClient({
  uri: 'http://localhost:4000/graphql',
  cache: new InMemoryCache()
});

// Execute query
const { data } = await client.query({
  query: GET_CHARACTERS
});

// Execute mutation
const { data } = await client.mutate({
  mutation: TOGGLE_FAVORITE,
  variables: { characterId: "1" }
});
```

## cURL Examples

```bash
# Get characters
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query { characters { results { id name status image } } }"}'

# Toggle favorite
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "mutation { toggleFavorite(characterId: \"1\") { id isFavorite } }"}'
```