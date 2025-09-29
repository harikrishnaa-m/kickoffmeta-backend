const competitions = require("../models/competitionModel");
exports.addCompetition = async (req, res) => {
  console.log("inside add competition controller");
  const {
    tournamentName,
    organizationName,
    format,
    eventLocation,
    dateOfEvent,
    endDate,
    numberOfTeams,
    numberOfRounds,
    entryFee,
    winnersPrize,
  } = req.body;
  let competitionImage = [];
  // req.files.map((item) => competitionImage.push(item.filename));
  competitionImage.push(req.file.filename);
  console.log(req);
  console.log(req.files);
  const email = req.payload?.userMail;
  try {
    const existingCompetition = await competitions.findOne({
      tournamentName,
    });
    if (existingCompetition) {
      return res.status(401).json("Tournament already exists");
    } else {
      //create a memmory object using an instance of competition model
      const newCompetition = new competitions({
        competitionImage,
        tournamentName,
        organizationName,
        format,
        eventLocation,
        dateOfEvent,
        endDate,
        numberOfTeams,
        numberOfRounds,
        entryFee,
        winnersPrize,
        userMail: email,
      });
      await newCompetition.save();
      return res.status(200).json(newCompetition);
    }
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Error while adding competition", error: err.message });
  }
};

//fetching competition
exports.getAllCompetitions = async (req, res) => {
  //for searching create seachKey
  const searchKey = req.query.search;
  try {
    const query = {
      tournamentName: {
        $regex: searchKey,
        $options: "i",
      },
    };
    const allCompetitions = await competitions.find(query);
    res.status(200).json(allCompetitions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//fetching single competition details
exports.getACompetition = async (req, res) => {
  try {
    const { id } = req.params;
    const ACompetition = await competitions
      .findOne({ _id: id })
      .populate("acceptedTeams");
    res.status(200).json(ACompetition);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
//updating the registered teams array
exports.registerTeamToCompetition = async (req, res) => {
  const { competitionId, teamId } = req.body;
  try {
    // Finding if competition exists or not
    const competition = await competitions.findById(competitionId);

    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    // Check if teamId is already in registeredTeams
    if (competition.registeredTeams.includes(teamId)) {
      return res.status(409).json({ message: "Team already registered" });
    }

    //  add the team
    const updatedCompetition = await competitions
      .findByIdAndUpdate(
        competitionId,
        { $addToSet: { registeredTeams: teamId } },
        { new: true }
      )
      .populate("registeredTeams");

    res.status(200).json(updatedCompetition);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error registering team", error: err.message });
  }
};
//fetch competition for organizer dashboard
exports.getOrganizerDashboardCompetition = async (req, res) => {
  const email = req.payload.userMail;
  try {
    const organizerCompetitions = await competitions
      .find({ userMail: email })
      .populate("registeredTeams");
    res.status(200).json(organizerCompetitions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// approve team for competition
exports.approveTeamForCompetition = async (req, res) => {
  const { competitionId, teamId } = req.body;
  try {
    // Find the competition first
    const competition = await competitions.findById(competitionId);
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    // check if acceptedTeams is already full
    if (competition.acceptedTeams.length >= competition.numberOfTeams) {
      return res.status(400).json({ message: "Accepted teams limit reached" });
    }

    // Add team to acceptedTeams if not already present
    const updatedCompetition = await competitions.findByIdAndUpdate(
      competitionId,
      { $addToSet: { acceptedTeams: teamId } },
      { new: true }
    );

    //  notification
    const io = req.app.get("io");
    // to get team and competition details for message
    const teamModel = require("../models/teamModel");
    const team = await teamModel.findById(teamId);
    io.emit("team-status", {
      teamId,
      competitionId,
      message: `${team.name} has been accepted for ${competition.tournamentName}`,
      status: "accepted",
    });
    res.status(200).json(updatedCompetition);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addFixture = async (req, res) => {
  const { competitionId, round, teamA, teamB, date, time } = req.body;
  try {
    const competition = await competitions.findById(competitionId);
    if (!competition)
      return res.status(404).json({ message: "Competition not found" });

    // Create fixture object
    const fixture = {
      round,
      teamA,
      teamB,
      scoreA: 0,
      scoreB: 0,
      date,
      time,
    };

    competition.fixtures.push(fixture);
    await competition.save();

    res.status(200).json({ message: "Fixture added", fixture });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.removeFixture = async (req, res) => {
  const { competitionId, fixtureId } = req.body;
  try {
    const competition = await competitions.findById(competitionId);
    if (!competition)
      return res.status(404).json({ message: "Competition not found" });

    competition.fixtures = competition.fixtures.filter(
      (f) => f._id.toString() !== fixtureId
    );
    await competition.save();

    res.status(200).json({ message: "Fixture removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFixture = async (req, res) => {
  const { competitionId, fixtureId, teamA, teamB, date, time } = req.body;
  try {
    const competition = await competitions.findById(competitionId);
    if (!competition)
      return res.status(404).json({ message: "Competition not found" });

    const fixture = competition.fixtures.id(fixtureId);
    if (!fixture) return res.status(404).json({ message: "Fixture not found" });

    fixture.teamA = teamA;
    fixture.teamB = teamB;
    fixture.date = date;
    fixture.time = time;

    await competition.save();
    res.status(200).json({ message: "Fixture updated", fixture });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateFixtureScore = async (req, res) => {
  const { competitionId, fixtureId, scoreA, scoreB } = req.body;
  try {
    const competition = await competitions.findById(competitionId);
    if (!competition)
      return res.status(404).json({ message: "Competition not found" });

    const fixture = competition.fixtures.id(fixtureId);
    if (!fixture) return res.status(404).json({ message: "Fixture not found" });

    fixture.scoreA = scoreA;
    fixture.scoreB = scoreB;

    await competition.save();
    res.status(200).json({ message: "Score updated", fixture });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//fetching single  for fixture page competition details
exports.fixtureGetACompetition = async (req, res) => {
  try {
    const { id } = req.params;
    const ACompetition = await competitions
      .findOne({ _id: id })
      .populate("fixtures.teamA")
      .populate("fixtures.teamB");

    res.status(200).json(ACompetition);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
