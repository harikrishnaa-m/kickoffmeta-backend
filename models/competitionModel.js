const mongoose = require("mongoose");

const fixtureSchema = new mongoose.Schema({
  round: { type: Number, required: true },
  teamA: { type: mongoose.Schema.Types.ObjectId, ref: "teams", required: true },
  teamB: { type: mongoose.Schema.Types.ObjectId, ref: "teams", required: true },
  scoreA: { type: Number, default: 0 },
  scoreB: { type: Number, default: 0 },
  date: { type: Date },
  time: { type: String },
});
const competitionSchema = new mongoose.Schema({
  competitionImage: {
    type: Array,
    required: false,
  },
  tournamentName: {
    type: String,
    required: true,
    trim: true,
  },
  organizationName: {
    type: String,
    required: true,
    trim: true,
  },
  format: {
    type: String,
    enum: [
      "Penalty Shootouts",
      "Mini Match",
      "Speed Game",
      "Full Game",
      "Virtual League",
    ],
    required: true,
  },
  eventLocation: {
    type: String,
    required: true,
    trim: true,
  },
  dateOfEvent: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  numberOfTeams: {
    type: Number,
    required: true,
  },
  numberOfRounds: {
    type: Number,
    required: true,
  },
  entryFee: {
    type: Number,
    required: true,
  },
  winnersPrize: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  userMail: { type: String },

  registeredTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: "teams" }],
  acceptedTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: "teams" }],
  fixtures: [fixtureSchema],
});

module.exports = mongoose.model("competitions", competitionSchema);
