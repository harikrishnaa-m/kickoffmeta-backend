const teams = require("../models/teamModel");
// add team
exports.addTeam = async (req, res) => {
  //destructure details from req body
  const { name, captain, activeCompetition, competitionHistory } = req.body;
  const logo = [];
  //push image to logo
  logo.push(req.file.filename);
  //retrieve users email to associate team with user
  console.log(req.payload);

  const email = req.payload?.userMail;
  try {
    const existingTeam = await teams.findOne({ name });
    if (existingTeam) {
      res.status(208).json(existingTeam);
    } else {
      //create a memmory object for storing data
      const newTeam = new teams({
        name,
        captain,
        logo,
        activeCompetition,
        competitionHistory,
        userMail: email,
      });
      await newTeam.save();
      res.status(200).json(newTeam);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//to update active competition array of team
exports.addActiveCompetition = async (req, res) => {
  const { teamId, competitionId } = req.body;
  try {
    const team = await teams
      .findByIdAndUpdate(
        teamId,
        {
          $addToSet: {
            activeCompetition: {
              competition: competitionId,
              status: "pending",
            },
          },
        },
        { new: true }
      )
      .populate("activeCompetition.competition");
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }
    res.status(200).json(team);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating team", error: err.message });
  }
};

exports.getTeamsManaged = async (req, res) => {
  const email = req.payload?.userMail;
  try {
    const managedTeams = await teams
      .find({ userMail: email })
      .populate("activeCompetition.competition");
    if (managedTeams.length > 0) {
      //as it returns an array
      res.status(200).json(managedTeams);
    } else {
      res.status(404).json({ message: "No teams managed" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update active competition status for a team
exports.updateActiveCompetitionStatus = async (req, res) => {
  const { teamId, competitionId, status } = req.body;
  try {
    const team = await teams.findOneAndUpdate(
      { _id: teamId, "activeCompetition.competition": competitionId },
      { $set: { "activeCompetition.$.status": status } },
      { new: true }
    );
    if (!team) {
      return res.status(404).json({
        message: "Team not found or not registered for this competition",
      });
    }

    // Socket.IO notification for rejection
    if (status === "rejected") {
      const io = req.app.get("io");
      const competitionModel = require("../models/competitionModel");
      const competition = await competitionModel.findById(competitionId);
      io.emit("team-status", {
        teamId,
        competitionId,
        message: `${team.name} has been rejected for ${competition.tournamentName}`,
        status: "rejected",
      });
    }

    res.status(200).json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
