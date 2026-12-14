const mongoose = require('mongoose');
const _ = require('underscore');

const setName = (name) => _.escape(name).trim();

//Acronym schema, only the acronym itself is required by the user(assuming blacklisting)
const AcronymSchema = new mongoose.Schema({
    acronym: {
        type: String,
        required: true,
        trim: true,
        set: setName,
    },
    expandedForm: {
        type: String,
        trim: true,
    },
    definition: {
        type: String,
        trim: true,
    },
    tags: {
        type: String,
    },
    blacklist: {
        type: Boolean,
        default: false,
    },
    ownerDisplayName: {
        type: String,
        trim: true,
        ref: 'Account',
    },
    owner: {
        type: mongoose.Schema.ObjectId,
        ref: 'Account',
    },
    score: {
        type: Number,
        default: 0,
    },
    createdDate: {
        type: Date,
        default: Date.now,
    },
    published:{
        type: Boolean,
        default: false,
    }
});

//Converts to API formfactor
AcronymSchema.statics.toAPI = (doc) => ({
    acronym: doc.acronym,
    expandedForm: doc.expandedForm,
    definition: doc.definition,
    tags: doc.tags,
    blacklist: doc.blacklist,
    ownerDisplayName: doc.ownerDisplayName,
    score: doc.score,
    published: doc.published,
});

const AcronymModel = mongoose.model('Acronym', AcronymSchema);
module.exports = AcronymModel;