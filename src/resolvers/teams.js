import { Team, User } from "../model.js"
import mongoose from "mongoose";

const mutations = {
    addTeam(parent, args, context, info) {
        const { team } = args
        const { title, description, members, teamLeader } = team

        let memberIds = []
        for (let memberId of members) {
            memberIds.push({ _id: new mongoose.Types.ObjectId(memberId) })
        }

        let teamLeaderId = { _id: new mongoose.Types.ObjectId(teamLeader) }

        const teamObj = new Team({
            _id: new mongoose.Types.ObjectId(),
            title,
            description,
            members: memberIds,
            teamLeader: teamLeaderId
        })

        return teamObj.save()
            .then(result => {
                return { ...result._doc }
            })
            .catch(err => {
                console.error(err)
            })
    }
};

const queries = {
    teams(parent, args, context, info) {
        return Team.find()
            .then(team => {
                return team.map(t => ({ ...t._doc }))
            })
            .catch(err => {
                console.error(err)
            })
    },
    team(parent, args, context, info) {
        return Team.findOne({ _id: args.id })
            .then(team => {
                return { ...team._doc }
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