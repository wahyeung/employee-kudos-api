import type { GraphQLContext } from '../auth/context';

export const resolvers = {
  Query: {
    // Helps verify the server is alive
    ping: () => 'pong',
    // Return current user if present
    me: (_: unknown, __: unknown, ctx: GraphQLContext) => ctx.currentUser,
  },
};