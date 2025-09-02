# Entity-Relationship Diagram (ERD) - Rick and Morty Database

This document contains the database structure diagram for the Rick and Morty project.

## ERD Diagram

```mermaid
erDiagram
    CHARACTERS {
        int id PK "Primary Key, Auto-increment"
        string name "Character name"
        string status "Status: Alive, Dead, unknown"
        string species "Character species"
        string type "Character type/subtype"
        string gender "Gender: Female, Male, Genderless, unknown"
        json origin "Origin information (name, url)"
        json location "Location information (name, url)"
        string image "Character image URL"
        json episode "Array of episode URLs"
        string url "Character URL in the API"
        string created "Creation date in the API"
        boolean isFavorite "Indicates if it's user's favorite"
        datetime createdAt "Database creation timestamp"
        datetime updatedAt "Last update timestamp"
    }
    
    COMMENTS {
        int id PK "Primary Key, Auto-increment"
        int characterId FK "Foreign Key to CHARACTERS"
        text text "Comment content"
        datetime createdAt "Creation timestamp"
        datetime updatedAt "Last update timestamp"
    }
    
    CHARACTERS ||--o{ COMMENTS : "has many"
```

## Entity Descriptions

### CHARACTERS
Main table that stores Rick and Morty character information obtained from the external API.

**Key Features:**
- Stores complete data from the Rick and Morty API
- Includes JSON fields for complex data (origin, location, episode)
- `isFavorite` field for user functionality
- Automatic timestamps for auditing

### COMMENTS
Table that stores user comments about specific characters.

**Key Features:**
- 1:N relationship with CHARACTERS (one character can have multiple comments)
- Cascade deletion when a character is deleted
- Automatic timestamps for auditing

## Relationships

- **CHARACTERS → COMMENTS**: One-to-many relationship (1:N)
  - One character can have multiple comments
  - One comment belongs to a single character
  - Implemented with foreign key `characterId` in the COMMENTS table
  - Configured with `onDelete: 'CASCADE'` for referential integrity

## Design Considerations

1. **Referential Integrity**: Foreign keys ensure data consistency
2. **Cascade Deletion**: Comments are automatically deleted if the associated character is deleted
3. **JSON Fields**: Allow storing complex API structures without excessive normalization
4. **Automatic Timestamps**: Facilitate auditing and change tracking
5. **Scalability**: The design allows easy addition of new related entities

## Technologies Used

- **ORM**: Sequelize
- **Database**: PostgreSQL
- **Migrations**: Sequelize CLI
- **Validations**: Sequelize built-in validators