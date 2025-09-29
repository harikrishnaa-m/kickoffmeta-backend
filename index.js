//import dotenv file
require("dotenv").config();
//import express
const express = require("express");
//import cors
const cors = require("cors");

//import http and socket.io
const http = require("http");
const socketIo = require("socket.io");

//create server
const kickoffServer = express();
//define port
const PORT = process.env.PORT || 3000;
//import db and route
const route = require("./routes/route");
const db = require("./config/db");
//implement cors
kickoffServer.use(cors());
kickoffServer.use(express.json()); //middleware
kickoffServer.use(route);
kickoffServer.use("/uploads", express.static("./uploads"));

//create http server and socket.io instance
const server = http.createServer(kickoffServer);
const io = socketIo(server, { cors: { origin: "*" } });

//make io accessible in controllers
kickoffServer.set("io", io);

server.listen(PORT, () => {
  console.log("Kickoff Server Listening on port:", PORT);
});
