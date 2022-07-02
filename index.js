import { ApolloServer } from 'apollo-server';
import { constraintDirective, constraintDirectiveTypeDefs } from 'graphql-constraint-directive';
import { makeExecutableSchema } from '@graphql-tools/schema';
import mongoose from 'mongoose';
import typeDefs from './src/schema.js';
import resolvers from './src/resolvers.js';

const connectToTheDatabase = async () => {
  await mongoose.connect('mongodb://localhost:27017/retrospectre')
}

connectToTheDatabase()

// The ApolloServer constructor requires two parameters: your schema
// definition and your set of resolvers.
let schema = makeExecutableSchema({ 
  typeDefs: [typeDefs, constraintDirectiveTypeDefs],
  resolvers 
});
schema = constraintDirective()(schema)

const server = new ApolloServer({ schema });

// The `listen` method launches a web server.
server.listen().then(({ url }) => {
  console.log(`🚀  Server ready at ${url}`);
});