# Rick and Morty App

Full-stack React + GraphQL application for exploring Rick and Morty characters.

## Quick Start

**Prerequisites:** Docker, Docker Compose

1. Clone and run:
   ```bash
   git clone <repository-url>
   cd rickAndMorty
   docker-compose up --build
   ```

2. Access:
   - **Frontend**: http://localhost:3000
   - **GraphQL API**: http://localhost:4000/graphql

3. Stop:
   ```bash
   docker-compose down
   ```

## Tech Stack

- **Frontend**: React 18, TypeScript, Apollo Client, TailwindCSS
- **Backend**: Express, Apollo Server, GraphQL, Sequelize
- **Database**: PostgreSQL, Redis cache

## Features

- Character listing with pagination and filters
- Character details and favorites
- Comments system
- GraphQL API with caching

## API Documentation

See `docs/API.md` for GraphQL schema and examples.