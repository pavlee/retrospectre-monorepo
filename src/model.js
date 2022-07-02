import mongoose from 'mongoose';
const { Schema } = mongoose

const UserSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
    },
    email: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    surname: {
        type: String,
        required: true
    },
    teams: [{
        type: Schema.Types.ObjectId,
        ref: 'Team',
    }]
})

const TeamSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
    },
    teamLeader: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    members: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }]
})

const CardItemSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
    },
    text: {
        type: String
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    postedDate: {
        type: String,
        required: true
    },
    actionItem: {
        type: Boolean,
        required: true
    },
    likes: {
        type: Number
    },
})

const CardSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
    },
    title: {
        type: String
    },
    description: {
        type: String
    },
    orderNumber: {
        type: Number
    },
    masked: {
        type: Boolean
    },
    items: {
        type: [CardItemSchema]
    }
})

const BoardSchema = new Schema({
    _id: {
        type: Schema.Types.ObjectId,
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    authorId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    teamId: {
        type: Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },
    cards: {
        type: [CardSchema]
    }
})

const User = mongoose.model('User', UserSchema)
const Team = mongoose.model('Team', TeamSchema)
const Board = mongoose.model('Board', BoardSchema)
const Card = mongoose.model('Card', CardSchema)
const CardItem = mongoose.model('CardItem', CardItemSchema)

export {
    User,
    Team,
    Board,
    Card,
    CardItem
}