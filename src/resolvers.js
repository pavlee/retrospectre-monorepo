import userResolvers from "./resolvers/users.js"
import boardResolvers from "./resolvers/boards.js"
import teamResolvers from "./resolvers/teams.js"
import { Team, User, Board, CardItem } from "./model.js"
import mongoose from "mongoose"

const resolvers = {
    Mutation: {
        ...userResolvers.mutations,
        ...teamResolvers.mutations,
        ...boardResolvers.mutations
    },
    Query: {
        ...userResolvers.queries,
        ...teamResolvers.queries,
        ...boardResolvers.queries
    },
    Team: {
        async members(parent) {
            if (parent.members) {
                let promises = []
                for (let memberId of parent.members) {
                    promises.push(User.findOne(new mongoose.Types.ObjectId(memberId)))
                }

                let users = await Promise.all(promises);
                return users.map(user => ({ ...user._doc }));
            } else {
                return []
            }
        }
    },
    User: {
        async teams(parent) {
            let teams = await Team.find({ "_id": { $in: parent.teams } })
            return teams.map(team => ({ ...team._doc }));
        }
    },
    CardItem: {
        async author(parent) {
            const author = await User.findOne(new mongoose.Types.ObjectId(parent.author._id))
            return author._doc
        }
    }
}

export default resolvers;