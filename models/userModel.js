const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  password: String,
  role: { type: String, default: "user", required: true },
  currentTeam: {
    type: String,
    default: null,
  },
  profilePic: { type: String, default: null },
  bio: { type: String, default: null },
});

module.exports = mongoose.model("users", userSchema);
