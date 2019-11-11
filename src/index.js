const path = require("path");
const http = require("http");
const express = require("express");
const socketio = require("socket.io");
const Filter = require("bad-words");

// loading functions from /src/utils/messages.js
const {
  generateMessage,
  generateLocationMessage
} = require("./utils/messages");

// loading functions from /src/utils/users.js
const {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom
} = require("./utils/users");

const app = express();
const server = http.createServer(app);
const io = socketio(server);

const port = process.env.PORT || 3000;
const publicDirectoryPath = path.join(__dirname, "../public");

app.use(express.static(publicDirectoryPath));

io.on("connection", socket => {
  console.log("New WebSocket connection");

  // Receiving username and room from client(chat.js)
  socket.on("join", (options, callback) => {
    // User checking/storing process and we are using spread operator for destructuring
    const { error, user } = addUser({ id: socket.id, ...options });
    // if an error is received
    if (error) {
      return callback(error);
    }
    // User will join the specific room
    socket.join(user.room);
    // Emitting the Welcome message to new client (Single Emit)
    socket.emit("message", generateMessage("Admin", "Welcome!"));
    // Emitting the message that a new user has joined, except the client itself
    socket.broadcast
      .to(user.room)
      .emit(
        "message",
        generateMessage("Admin", `${user.username} has joined!`)
      );
    // emitting the room data when a user join
    io.to(user.room).emit("roomData", {
      room: user.room,
      users: getUsersInRoom(user.room)
    });
    // calling the callback fx without any error
    callback();
  });

  // Receiving the message from client
  socket.on("sendMessage", (message, callback) => {
    // checking for bad words
    const filter = new Filter();
    if (filter.isProfane(message)) {
      return callback("Profanity is not allowed");
    }
    const user = getUser(socket.id);
    // Sending the new message to all client
    io.to(user.room).emit("message", generateMessage(user.username, message));
    // Ack send by the server
    callback();
  });

  // Receiving the location from client
  socket.on("sendLocation", (coords, callback) => {
    const user = getUser(socket.id);
    // Sending the client location to all clients
    io.to(user.room).emit(
      "locationMessage",
      generateLocationMessage(
        user.username,
        `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`
      )
    );
    // notifying the client as the location has been shared
    callback();
  });

  // Receiving the disconnect call from the client
  socket.on("disconnect", () => {
    // Removing the user from the array and storing it in a variable user
    const user = removeUser(socket.id);
    if (user) {
      // Sending message to other client when a client disconnects
      io.to(user.room).emit(
        "message",
        generateMessage("Admin", `${user.username} has left!`)
      );
      // emitting the room data when a user disconnects
      io.to(user.room).emit("roomData", {
        room: user.room,
        users: getUsersInRoom(user.room)
      });
    }
  });
});

server.listen(port, () => {
  console.log(`Server is up on port ${port}!`);
});

// Learning
// socket,emit, io.emit, socket.broadcast.emit
// socket.emit, io.to(roomName).emit, socket.broadcast.to(roomName).emit
