import { Board, Card } from "../model.js"
import mongoose from "mongoose";
import { ApolloError } from 'apollo-server-errors';

const mutations = {
    async addBoard(parent, args, context, info) {
        const boardInput = args.board
        delete boardInput.id;

        const board = new Board({
            _id: new mongoose.Types.ObjectId(),
            ...boardInput,
            authorId: new mongoose.Types.ObjectId("625c3f259f82fafd373d7a5b")
        })

        // TODO need to add authorId based on a token

        return board.save()
            .then(result => {
                return { ...result._doc }
            })
            .catch(err => {
                console.error(err)
            })
    },
    async updateBoard(parent, args, context, info) {

        const boardInput = args.board
        const id = boardInput.id
        delete boardInput.id;
        const boardDb = await Board.findOne({ _id: id }).exec()
        let boardObj = boardDb._doc

        console.log('Board before update: ', boardObj)

        boardObj = {
            ...boardObj,
            ...boardInput
        }

        await Board.updateOne({ _id: boardObj._id }, boardObj);

        console.log('Board after update: ', boardObj)
        return boardObj;
    },
    async deleteBoard(parent, args, context, info) {
        const id = args.id;
        const board = await Board.findOne({ _id: id }).exec()
        const boardObj = board._doc
        await Board.deleteOne({ _id: id });
        return boardObj;
    },
    async addCard(parent, args, context, info) {
        const { boardId, card } = args
        delete card.id;
        card._id = new mongoose.Types.ObjectId()

        const board = await Board.findOne({ _id: boardId }).exec()
        const boardObj = board._doc
        
        if (!boardObj.cards)
            boardObj.cards = []

        boardObj.cards.push(card)

        await Board.updateOne({ _id: boardObj._id }, boardObj);
        return card;
    },
    async updateCard(parent, args, context, info) {
        const boardId = args.boardId
        const cardInput = args.card
        const board = await Board.findOne({ _id: boardId }).exec()
        const boardObj = board._doc

        const cardId = cardInput.id;
        removeCard(boardObj, cardId);
        delete cardInput.id;

        const card = new Card({
            _id: new mongoose.Types.ObjectId(cardId),
            ...cardInput
        });
        boardObj.cards.push(card)

        await Board.updateOne({ _id: boardObj._id }, boardObj);
        return card;
    },
    async deleteCard(parent, args, context, info) {
        const { boardId, cardId } = args
        const board = await Board.findOne({ _id: boardId }).exec()
        const boardObj = board._doc

        console.log('How it looks before: ', boardObj)

        removeCard(boardObj, cardId);

        console.log('How it looks after: ', boardObj)

        await Board.updateOne({ _id: boardObj._id }, boardObj);
        return boardObj;
    }
};

function removeCard(board, cardId) {
    cardId = new mongoose.Types.ObjectId(cardId)
    if (!board.cards || board.cards.length == 0)
            throw new ApolloError('Board \'' + board._id + '\' doesn\'t contain any cards to update', 'NO_CARDS_ON_THE_BOARD')

    if (!cardId)
        throw new ApolloError('Provided card input doesn\'t have id field populated', 'CARD_ID_FIELD_EMPTY');

    board.cards = board.cards.filter(card => !cardId.equals(card._id))
    return board;
}

const queries = {
    boards(parent, args, context, info) {
        return Board.find()
            .then(board => {
                return board.map(u => ({ ...u._doc }))
            })
            .catch(err => {
                console.error(err)
            })
    },
    board(parent, args, context, info) {
        return Board.findOne({ _id: args.id })
            .then(board => {
                console.log("Found board: ", board)
                return { ...board._doc }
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