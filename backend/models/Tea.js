const mongoose = require('mongoose');

const teaSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Tea name is required'],
            trim: true
        },
        price: {
            type: Number,
            required: [true, 'Tea price is required'],
            min: 0
        },
        image: {
            type: String,
            required: [true, 'Tea image URL is required'],
            trim: true
        },
        description: {
            type: String,
            required: [true, 'Tea description is required'],
            trim: true
        },
        category: {
            type: String,
            required: [true, 'Tea category is required'],
            trim: true
        },
        tag: {
            type: String,
            default: 'FRESH',
            trim: true
        },
        reviewsCount: {
            type: Number,
            default: 100
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Tea', teaSchema);
