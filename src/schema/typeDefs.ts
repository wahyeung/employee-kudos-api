export const typeDefs = /* GraphQL */ `
  """Basic user info for demo"""
  type User {
    id: ID!
    displayName: String!
    role: Role!
    teamIds: [ID!]!
  }

  enum Role { EMPLOYEE MANAGER HR ADMIN }

  type Query {
    """Simple liveness check"""
    ping: String!

    """Current user derived from Authorization header"""
    me: User
  }
`;