const users = require("../models/userModel");
const jwt = require("jsonwebtoken");
//1Register
exports.register = async (req, res) => {
  //collecting data from request body
  const { fullName, email, password, role, currentTeam, profilePic, bio } =
    req.body;
  try {
    const existinguser = await users.findOne({ email });
    if (existinguser) {
      return res.status(401).json("User already existing");
    } else {
      const newUser = new users({
        fullName,
        email,
        password,
        role,
        currentTeam,
        profilePic,
        bio,
      });
      await newUser.save();
      res.status(201).json(newUser);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//login
exports.login = async (req, res) => {
  console.log("Received Login Request Body:", req.body);
  const { email, password } = req.body;
  try {
    const existinguser = await users.findOne({ email });
    if (existinguser) {
      if (existinguser.password == password) {
        const token = jwt.sign(
          { userMail: existinguser.email },
          "superkey2025"
        );
        res.status(200).json({ existinguser, token });
      } else {
        res.status(400).send("password missmatch");
      }
    } else {
      res.status(400).send("email is not registered");
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//googleauth
exports.googleAuth = async (req, res) => {
  const { fullName, email, password, photo } = req.body;
  try {
    const existinguser = await users.findOne({ email });
    if (existinguser) {
      const token = jwt.sign({ userMail: existinguser.email }, "superkey2025");
      res.status(200).json({ existinguser, token });
    } else {
      const newUser = new users({
        fullName,
        email,
        password,
        profilePic,
      });
      await newUser.save();
      const token = jwt.sign({ userMail: newUser.email }, "superkey2025");
      res.status(200).json({ existinguser: newUser, token });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//get details
exports.getUser = async (req, res) => {
  try {
    const email = req.payload.userMail;
    const user = await users.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//edit userdetails
exports.editUser = async (req, res) => {
  try {
    const email = req.payload.userMail;

    const update = {
      fullName: req.body.fullName,
      currentTeam: req.body.currentTeam,
      bio: req.body.bio,
    };

    if (req.file) {
      update.profilePic = req.file.filename;
    }

    const updatedUser = await users.findOneAndUpdate(
      { email },
      { $set: update },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
