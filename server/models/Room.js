const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  capacity: { type: Number, required: true },
  building: { type: String, default: 'Main Block' },
  type: { type: String, enum: ['lecture', 'lab', 'seminar'], default: 'lecture' }
}, { timestamps: true });

module.exports = mongoose.model('Room', RoomSchema);
