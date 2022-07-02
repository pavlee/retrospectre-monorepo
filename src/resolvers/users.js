import { User, Team } from "../model.js"
import mongoose from "mongoose";
import { ApolloError } from 'apollo-server-errors';

const mutations = {
    addUser(parent, args, context, info) {
        const { name, surname, email } = args
        const userObj = new User({
            _id: new mongoose.Types.ObjectId(),
            name,
            surname,
            email
        })
        return userObj.save()
            .then(result => {
                return { ...result._doc }
            })
            .catch(err => {
                console.error(err)
            })
    },
    async updateUser(parent, args, context, info) {
        const { name, surname, email } = args
        const id = args.id
        const user = await User.findOne({ _id: id }).exec()
        let userObj = user._doc

        console.log('User before update: ', userObj)

        userObj.name = name
        userObj.surname = surname
        userObj.email = email

        console.log('User after update: ', userObj)

        await User.updateOne({ _id: userObj._id }, userObj);
        return userObj;
    },
    async addUserToTheTeam(parent, args, context, info) {
        const { userId, teamId } = args
        const userObjectId = new mongoose.Types.ObjectId(userId)
        const teamObjectId = new mongoose.Types.ObjectId(teamId)

        const userObj = await User.findOne({ _id: userObjectId }).exec()
        const teamObj = await Team.findOne({ _id: teamObjectId }).exec()

        if (!userObj.teams)
            userObj.teams = []

        if (!teamObj.members)
            teamObj.members = []

        if (!userObj.teams.includes(teamObjectId))
            userObj.teams.push(teamObjectId)
        if (!teamObj.members.includes(userObjectId))
            teamObj.members.push(userObjectId)

        await Promise.all([User.updateOne({ _id: userObj._id }, userObj), Team.updateOne({ _id: teamObj._id }, teamObj)])
        return userObj;
    },
    async removeUserFromTheTeam(parent, args, context, info) {
        const { userId, teamId } = args
        console.log("UserID: ", userId)
        console.log("TeamID: ", teamId)
        const userObjectId = new mongoose.Types.ObjectId(userId)
        const teamObjectId = new mongoose.Types.ObjectId(teamId)

        const user = await User.findOne({ _id: userObjectId }).exec()
        const userObj = user._doc
        const team = await Team.findOne({ _id: teamObjectId }).exec()
        const teamObj = team._doc

        console.log('User Query: ', userObj)

        if (!userObj.teams?.includes(teamObjectId) && !teamObj.members?.includes(userObjectId))
            throw new ApolloError('User is already not a member of the team \'' + teamObj.title + '\'', 'NOT_MEMBER_OF_THE_TEAM')

        if (userObj.teams?.includes(teamObjectId)) {
            let i = userObj.teams.indexOf(teamObjectId);
            userObj.teams.splice(i, 1)
        }

        if (teamObj.members?.includes(userObjectId)) {
            let i = teamObj.members.indexOf(userObjectId);
            teamObj.members.splice(i, 1)
        }
        
        await Promise.all([User.updateOne({ _id: userObj._id }, userObj), Team.updateOne({ _id: teamObj._id }, teamObj)])
        return userObj
    }
};

const queries = {
    users(parent, args, context, info) {
        return User.find()
            .then(user => {
                return user.map(u => ({ ...u._doc }))
            })
            .catch(err => {
                console.error(err)
            })
    },
    user(parent, args, context, info) {
        return User.findOne(new mongoose.Types.ObjectId(args.id))
            .then(user => {
                console.log("Found user: ", user)
                return { ...user._doc }
            })
            .catch(err => {
                console.error(err)
            })
    }
};

export default {
    mutations,
    queries
};