import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { ArrowLeft, Heart, MessageCircle, Trash2, Send } from 'lucide-react';
import { GET_CHARACTER, TOGGLE_FAVORITE_WITH_CACHE, ADD_COMMENT, DELETE_COMMENT, GET_FAVORITE_CHARACTERS } from '../lib/queries';
import { Character, GetCharacterVariables, ToggleFavoriteVariables, AddCommentVariables, DeleteCommentVariables } from '../types';

const CharacterDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [commentText, setCommentText] = useState('');

  const { loading, error, data, refetch } = useQuery(GET_CHARACTER, {
    variables: { id: id! } as GetCharacterVariables,
    skip: !id,
    errorPolicy: 'all'
  });

  const [toggleFavorite, { loading: toggleLoading }] = useMutation(TOGGLE_FAVORITE_WITH_CACHE, {
    update(cache, { data }) {
      if (data?.toggleFavorite) {
        const updatedCharacter = data.toggleFavorite;
        
        // Update the character in the cache
        cache.writeQuery({
          query: GET_CHARACTER,
          variables: { id: updatedCharacter.id },
          data: { character: updatedCharacter }
        });
        
        // Update the favorites list
        try {
          const existingFavorites = cache.readQuery({
            query: GET_FAVORITE_CHARACTERS
          });
          
          if (existingFavorites) {
            const favoritesData = existingFavorites as { favoriteCharacters: Character[] };
            let newFavorites;
            
            if (updatedCharacter.isFavorite) {
              // Add to favorites if not already there
              const isAlreadyFavorite = favoritesData.favoriteCharacters.some(
                (char: Character) => char.id === updatedCharacter.id
              );
              
              if (!isAlreadyFavorite) {
                newFavorites = [...favoritesData.favoriteCharacters, updatedCharacter];
              } else {
                newFavorites = favoritesData.favoriteCharacters;
              }
            } else {
              // Remove from favorites
              newFavorites = favoritesData.favoriteCharacters.filter(
                (char: Character) => char.id !== updatedCharacter.id
              );
            }
            
            cache.writeQuery({
              query: GET_FAVORITE_CHARACTERS,
              data: { favoriteCharacters: newFavorites }
            });
          }
        } catch (error) {
          // Favorites query might not be in cache yet, that's ok
          console.log('Favorites not in cache yet');
        }
      }
    },
    errorPolicy: 'all'
  });

  const [addComment, { loading: addCommentLoading }] = useMutation(ADD_COMMENT, {
    onCompleted: () => {
      setCommentText('');
      refetch();
    },
    errorPolicy: 'all'
  });

  const [deleteComment] = useMutation(DELETE_COMMENT, {
    onCompleted: () => {
      refetch();
    },
    errorPolicy: 'all'
  });

  const handleToggleFavorite = async () => {
    if (!id) return;
    try {
      await toggleFavorite({
        variables: { characterId: id } as ToggleFavoriteVariables
      });
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !commentText.trim()) return;
    
    try {
      await addComment({
        variables: {
          characterId: id,
          text: commentText.trim()
        } as AddCommentVariables
      });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment({
        variables: { commentId } as DeleteCommentVariables
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading character...</p>
        </div>
      </div>
    );
  }

  if (error || !data?.character) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading character</p>
          <p className="text-gray-600 mb-4">{error?.message || 'Character not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  const character: Character = data.character;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Character Detail</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="md:flex">
            {/* Character Image */}
            <div className="md:w-1/2">
              <img
                src={character.image}
                alt={character.name}
                className="w-full h-64 md:h-full object-cover"
              />
            </div>

            {/* Character Info */}
            <div className="md:w-1/2 p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-3xl font-bold text-gray-900">{character.name}</h2>
                <button
                  onClick={handleToggleFavorite}
                  disabled={toggleLoading}
                  className={`p-2 rounded-lg transition-colors ${
                    character.isFavorite
                      ? 'text-red-600 bg-red-50 hover:bg-red-100'
                      : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                  } ${toggleLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Heart className={`w-6 h-6 ${character.isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Status</h3>
                  <div className="flex items-center mt-1">
                    <span className={`inline-block w-3 h-3 rounded-full mr-2 ${
                      character.status === 'Alive' ? 'bg-green-500' :
                      character.status === 'Dead' ? 'bg-red-500' : 'bg-gray-500'
                    }`}></span>
                    <span className="text-lg text-gray-900">{character.status}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Species</h3>
                  <p className="text-lg text-gray-900 mt-1">{character.species}</p>
                </div>

                {character.type && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Type</h3>
                    <p className="text-lg text-gray-900 mt-1">{character.type}</p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Gender</h3>
                  <p className="text-lg text-gray-900 mt-1">{character.gender}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Origin</h3>
                  <p className="text-lg text-gray-900 mt-1">{character.origin.name}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Location</h3>
                  <p className="text-lg text-gray-900 mt-1">{character.location.name}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Episodes</h3>
                  <p className="text-lg text-gray-900 mt-1">{character.episode.length} episodes</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <MessageCircle className="w-5 h-5 text-gray-600" />
            <h3 className="text-xl font-semibold text-gray-900">
              Comments ({character.comments.length})
            </h3>
          </div>

          {/* Add Comment Form */}
          <form onSubmit={handleAddComment} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={addCommentLoading}
              />
              <button
                type="submit"
                disabled={!commentText.trim() || addCommentLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                {addCommentLoading ? 'Sending...' : 'Send'}
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-4">
            {character.comments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              character.comments.map((comment) => (
                <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <p className="text-gray-900 flex-1">{comment.text}</p>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="ml-2 p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete comment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {comment.createdAt && !isNaN(new Date(comment.createdAt).getTime()) 
                      ? new Date(comment.createdAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Just now'
                    }
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterDetail;