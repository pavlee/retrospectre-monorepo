import { gql } from 'apollo-server';

// A schema is a collection of type definitions (hence "typeDefs")
// that together define the "shape" of queries that are executed against
// your data.
const typeDefs = gql`
  # Comments in GraphQL strings (such as this one) start with the hash (#) symbol.
  
  type User {
    _id: String!,
    name: String! @constraint(pattern: "^[a-zA-Z]{2,}$"),
    surname: String! @constraint(pattern: "^[a-zA-Z]{2,}$"),
    email: String! @constraint(minLength: 5, format: "email"),
    teams: [Team]
  }

  type Team {
    _id: String!,
    teamLeader: User!,
    title: String! @constraint(pattern: "^[a-zA-Z0-9]+$"),
    description: String,
    members: [User]
  }

  type Board {
    _id: String!,
    title: String,
    description: String,
    authorId: String,
    teamId: String,
    cards: [Card]
  }

  type CardItem {
    _id: String!,
    text: String,
    author: User,
    postedDate: String!,
    actionItem: Boolean!,
    likes: Int
  }

  type Card {
    _id: String!,
    title: String,
    description: String,
    orderNumber: Int,
    masked: Boolean,
    items: [CardItem]
  }

  input TeamInput {
    title: String, 
    description: String, 
    members: [String],
    teamLeader: String
  }

  input BoardInput {
    id: String, title: String!, description: String, teamId: String!
  }

  input CardInput {
    id: String,
    title: String,
    description: String,
    orderNumber: Int,
    masked: Boolean
  }

  input CardItemInput {
    id: String,
    text: String,
    actionItem: Boolean
  }

  type Mutation {
    addUser(name: String!, surname: String!, email: String!) : User,
    updateUser(id: String!, name: String!, surname: String!, email: String!) : User,
    addUserToTheTeam(userId: String!, teamId: String!) : User,
    removeUserFromTheTeam(userId: String!, teamId: String!) : User,
    addTeam(team: TeamInput!) : Team,
    addBoard(board: BoardInput!) : Board,
    updateBoard(board: BoardInput!) : Board,
    deleteBoard(id: String!) : Board,
    addCard(boardId: String!, card: CardInput!) : Card,
    updateCard(boardId: String!, card: CardInput!) : Card,
    deleteCard(boardId: String!, cardId: String!) : Board,
    addCardItem(boardId: String!, cardId: String!, cardItem: CardItemInput!) : CardItem,
    updateCardItem(boardId: String!, cardId: String!, cardItem: CardItemInput!) : CardItem,
    deleteCardItem(boardId: String!, cardId: String!, id: String!) : CardItem
  }

  # The "Query" type is special: it lists all of the available queries that
  # clients can execute, along with the return type for each. In this
  # case, the "books" query returns an array of zero or more Books (defined above).
  type Query {
    users: [User],
    user(id: String): User,
    teams: [Team],
    team(id: String): Team,
    boards: [Board],
    board(id: String): Board,
  }
`;

export default typeDefs;