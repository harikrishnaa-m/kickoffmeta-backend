const mongoose = require("mongoose");
const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  captain: { type: String, required: true },
  logo: { type: Array, required: true },
  activeCompetition: [
    {
      competition: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "competitions",
      },
      status: {
        type: String,
        default: "pending",
      },
    },
  ],
  competitionHistory: [
    { type: mongoose.Schema.Types.ObjectId, ref: "competitions" },
  ],
  userMail: { type: String },
});
module;
module.exports = mongoose.model("teams", teamSchema);
