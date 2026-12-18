
const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    }

});

const Zone = mongoose.model("Zone", zoneSchema);

module.exports = Zone;
