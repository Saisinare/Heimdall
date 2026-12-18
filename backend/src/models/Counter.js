import mongoose from 'mongoose';

// Remembers the last reference number used, so two reports never share one.
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // the counter's name, for example "report"
  lastNumber: { type: Number, required: true },
});

export default mongoose.model('Counter', counterSchema);
