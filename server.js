const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let users = {}; // socket.id -> { name }

io.on("connection", socket => {

  socket.on("join", name => {
    socket.username = name;
    users[socket.id] = { name };

    io.emit("users", Object.values(users).map(u => u.name));
    io.emit("system", { text: `${name} joined` });
  });

  socket.on("text", msg => {
    io.emit("text", { from: socket.username, msg });
  });

  socket.on("voice", audio => {
    io.emit("voice", { from: socket.username, audio });
  });

  socket.on("disconnect", () => {
    if (socket.username) {
      delete users[socket.id];
      io.emit("users", Object.values(users).map(u => u.name));
      io.emit("system", { text: `${socket.username} left` });
    }
  });

});

server.listen(3000, () =>
  console.log("Backend running on http://localhost:3000")
);
server.listen(process.env.PORT || 3000);
