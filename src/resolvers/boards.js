import { Board, Card, CardItem } from "../model.js"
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

        boardObj = {
            ...boardObj,
            ...boardInput
        }

        await Board.updateOne({ _id: boardObj._id }, boardObj)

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

        removeCard(boardObj, cardId);

        await Board.updateOne({ _id: boardObj._id }, boardObj);
        return boardObj;
    },
    async addCardItem(parent, args, context, info) {
        const cardItemInput = args.cardItem
        delete cardItemInput.id;

        const board = await findBoard(args.boardId)
        const card = await findCard(board, args.cardId)
        
        if (!card.items)
            card.items = []

        // TODO replace authorId with authorId from the auth token

        const cardItem = new CardItem({
            _id: new mongoose.Types.ObjectId(),
            ...cardItemInput,
            postedDate: new Date(),
            author: new mongoose.Types.ObjectId("625c3f259f82fafd373d7a5b"),
            likes: 0
        });
        
        card.items.push(cardItem)

        await Board.updateOne({ _id: board._id }, board);
        return cardItem;
    },
    async updateCardItem(parent, args, context, info) {
        const cardItemInput = args.cardItem
        const cardItemId = cardItemInput.id
        delete cardItemInput.id;

        const board = await findBoard(args.boardId)
        const card = await findCard(board, args.cardId)
        let cardItem = await findCardItem(card, cardItemId)
            
        // TODO replace authorId with authorId from the auth token

        console.log('What does cardItem look like before update?: ', cardItem)

        const cardItems = card.items?.map(item => item._doc)
        if (cardItems?.includes(cardItem)) {
            let i = cardItems.indexOf(cardItem);
            card.items.splice(i, 1)
            cardItem = {
                ...cardItem,
                ...cardItemInput
            }
            card.items.splice(i, 0, cardItem)
        }

        console.log('What does cardItem look like after update?: ', cardItem)

        await Board.updateOne({ _id: board._id }, board);
        return cardItem;
    },
    async deleteCardItem(parent, args, context, info) {
        const { boardId, cardId, id } = args

        const board = await findBoard(boardId)
        const card = await findCard(board, cardId)
        
        await findCardItem(card, id)
        const cardItemId = new mongoose.Types.ObjectId(id)
        const cardItem = card.items.filter(item => cardItemId.equals(item._id))[0]

        card.items = card.items.filter(item => !cardItemId.equals(item._id))

        // TODO make sure only original author can delete it's own posts and not any other person

        await Board.updateOne({ _id: board._id }, board);
        return cardItem;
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

async function findBoard(boardId) {
    const board = await Board.findOne({ _id: boardId }).exec()
    if (!board)
        throw new ApolloError('Board with id \'' + boardId + '\' doesn\'t exist', 'BOARD_NOT_FOUND')
    return board._doc;
}

async function findCard(board, cardId) {
    cardId = new mongoose.Types.ObjectId(cardId)
    const card = board.cards.filter(card => card._id.equals(cardId))[0]
    if (!card)
        throw new ApolloError('Board doesn\'t contain a card with id \'' + cardId + '\'', 'CARD_NOT_FOUND')
    return card._doc;
}

async function findCardItem(card, itemId) {
    itemId = new mongoose.Types.ObjectId(itemId)
    const item = card.items.filter(item => itemId.equals(item._id))[0]
    if (!item)
        throw new ApolloError('Card doesn\'t contain an item with id \'' + itemId + '\'', 'ITEM_NOT_FOUND')
    return item._doc;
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