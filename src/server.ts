import http from 'http';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/use/ws';
import { buildContext } from './auth/context';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './schema/resolvers';

async function start() {
  const app = express();
  const httpServer = http.createServer(app);

  // Build GraphQL schema
  const schema = makeExecutableSchema({ typeDefs, resolvers });

  // WebSocket server for GraphQL subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  });
  // Note: keep a reference if you want to dispose later on shutdown
  useServer({ schema, context: async (ctx) => buildContext(ctx.extra.request) }, wsServer);

  const server = new ApolloServer({ schema });
  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    bodyParser.json(),
    // Attach context for HTTP operations (queries/mutations)
    expressMiddleware(server, {
      context: async ({ req }) => buildContext(req),
    })
  );

  const PORT = process.env.PORT || 4000;
  httpServer.listen(PORT, () => {
    console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
    console.log(`Subscriptions over ws at ws://localhost:${PORT}/graphql`);
  });
}

start().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});