const { characterResolvers } = require('./characterResolvers');
const { favoriteResolvers } = require('./favoriteResolvers');
const { commentResolvers } = require('./commentResolvers');

// Combine all resolvers
const resolvers = {
  Query: {
    ...characterResolvers.Query,
    ...favoriteResolvers.Query
  },
  Mutation: {
    ...favoriteResolvers.Mutation,
    ...commentResolvers.Mutation
  }
};

module.exports = { resolvers };