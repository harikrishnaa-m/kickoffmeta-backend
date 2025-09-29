//import express
const express = require("express");
//import jwt middleware
const jwtMiddleware = require("../middlewares/jwtMiddleware");
//import multer middleware
const multerMiddleware = require("../middlewares/multerMiddleware");
//import email controller
const emailController = require("../controllers/emailController");
//import user controller
const userController = require("../controllers/userController");
//import competitioncontroller
const competitionController = require("../controllers/competitionController");
//import teamController
const teamController = require("../controllers/teamController");
//import stripeCOntroller
const stripeController = require("../controllers/stripeController");
//import notification controller
const notificationController = require("../controllers/notificationController");
//create an instance of route
const route = new express.Router();

//defininf paths
//api call for email
route.post("/api/send-email", emailController.sendEmail);
//api call for register
route.post("/api/register", userController.register);
//api for login
route.post("/api/login", userController.login);
//google login
route.post("/api/google-login", userController.googleAuth);
//add competition
route.post(
  "/api/add-competition",
  jwtMiddleware,
  multerMiddleware.single("competitionImage"),
  competitionController.addCompetition
);
//add team
route.post(
  "/api/add-team",
  jwtMiddleware,
  multerMiddleware.single("logo"),
  teamController.addTeam
);
//get all competitions
route.get("/api/allCompetitions", competitionController.getAllCompetitions);
//get single competition details
route.get("/api/competition/:id", competitionController.getACompetition);
//stripe
route.post(
  "/api/create-checkout-session",
  stripeController.createCheckoutSession
);
route.post(
  "/api/create-checkout-session1",
  stripeController.createCheckoutSession1
);
//for updating competition's registeredTeams
route.put(
  "/api/competition/register-team",
  jwtMiddleware,
  competitionController.registerTeamToCompetition
);
//for updating activecompetition array of team
route.put(
  "/api/team/add-active-competition",
  jwtMiddleware,
  teamController.addActiveCompetition
);
//getUser
route.get("/api/user", jwtMiddleware, userController.getUser);
//update user
route.put(
  "/api/user",
  jwtMiddleware,
  multerMiddleware.single("profilePic"),
  userController.editUser
);

// Route to get teams managed by the logged-in user
route.get("/api/teamsmanaged", jwtMiddleware, teamController.getTeamsManaged);
//organizer dashboard competitions
route.get(
  "/api/organizer/competitions",
  jwtMiddleware,
  competitionController.getOrganizerDashboardCompetition
);

route.put(
  "/api/competition/approve-team",
  jwtMiddleware,
  competitionController.approveTeamForCompetition
);

route.put(
  "/api/team/update-active-competition-status",
  jwtMiddleware,
  teamController.updateActiveCompetitionStatus
);

route.post("/api/notification", notificationController.saveNotification);
route.get("/api/notification/:userId", notificationController.getNotifications);
//add fixture
route.post("/api/competition/add-fixture", competitionController.addFixture);
route.post(
  "/api/competition/remove-fixture",
  competitionController.removeFixture
);
route.put(
  "/api/competition/update-fixture",
  competitionController.updateFixture
);
route.put(
  "/api/competition/update-fixture-score",
  competitionController.updateFixtureScore
);
route.get(
  "/api/fixturecompetition/:id",
  competitionController.fixtureGetACompetition
);
//exporting route
module.exports = route;
