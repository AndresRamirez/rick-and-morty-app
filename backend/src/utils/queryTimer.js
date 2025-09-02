/**
 * Query Timer Decorator
 * Decorator to measure and log execution time of GraphQL resolvers
 */

/**
 * Decorator that measures the execution time of a resolver function
 * @param {string} resolverName - Resolver name for logging
 * @param {Function} resolverFunction - Resolver function to decorate
 * @returns {Function} - Decorated resolver function with time measurement
 */
function withQueryTimer(resolverName, resolverFunction) {
  return async function(...args) {
    const startTime = Date.now();
    const startTimeHR = process.hrtime.bigint();
    
    console.log(`🚀 [${resolverName}] Starting query...`);
    
    try {
      // Execute the original resolver
      const result = await resolverFunction.apply(this, args);
      
      // Calculate elapsed time
      const endTime = Date.now();
      const endTimeHR = process.hrtime.bigint();
      const durationMs = endTime - startTime;
      const durationNs = Number(endTimeHR - startTimeHR);
      const precisionMs = (durationNs / 1000000).toFixed(2);
      
      // Log execution time
      console.log(`✅ [${resolverName}] Query completed in ${durationMs}ms (${precisionMs}ms precision)`);
      
      return result;
    } catch (error) {
      // Calculate time in case of error
      const endTime = Date.now();
      const durationMs = endTime - startTime;
      
      console.log(`❌ [${resolverName}] Query failed after ${durationMs}ms - Error: ${error.message}`);
      
      // Re-throw the error
      throw error;
    }
  };
}

/**
 * Helper function to apply the decorator to multiple resolvers
 * @param {Object} resolvers - Object with resolvers to decorate
 * @param {string} type - Resolver type ('Query' or 'Mutation')
 * @returns {Object} - Object with decorated resolvers
 */
function decorateResolvers(resolvers, type = 'Query') {
  const decoratedResolvers = {};
  
  for (const [resolverName, resolverFunction] of Object.entries(resolvers)) {
    if (typeof resolverFunction === 'function') {
      decoratedResolvers[resolverName] = withQueryTimer(
        `${type}.${resolverName}`,
        resolverFunction
      );
    } else {
      decoratedResolvers[resolverName] = resolverFunction;
    }
  }
  
  return decoratedResolvers;
}

/**
 * Function to format time statistics
 * @param {number} durationMs - Duration in milliseconds
 * @returns {string} - Formatted time with colors for console
 */
function formatExecutionTime(durationMs) {
  if (durationMs < 100) {
    return `\x1b[32m${durationMs}ms\x1b[0m`; // Green for fast times
  } else if (durationMs < 500) {
    return `\x1b[33m${durationMs}ms\x1b[0m`; // Yellow for moderate times
  } else {
    return `\x1b[31m${durationMs}ms\x1b[0m`; // Red for slow times
  }
}

module.exports = {
  withQueryTimer,
  decorateResolvers,
  formatExecutionTime
};