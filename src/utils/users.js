// This file includes 4 functions addUser, removeUser, getUser, getUsersInRoom

// Initializing users array
const users = [];

// addUser() function to keep a track of all the users in a room
const addUser = ({ id, username, room }) => {
  // Clean the data
  username = username.trim().toLowerCase();
  room = room.trim().toLowerCase();

  // Validate the data
  if (!username || !room) {
    return {
      error: "Username and Room are required!"
    };
  }

  // Check for existing user
  const existingUser = users.find(user => {
    return user.room === room && user.username === username;
  });

  // Validate Username and ask the client to provide other name
  if (existingUser) {
    return {
      error: "Username is in use!"
    };
  }

  // Store User
  const user = { id, username, room };
  users.push(user);
  return { user };
};

// removeUser() function
const removeUser = id => {
  const index = users.findIndex(user => user.id === id);
  // removing the user if the index is not equal to -1
  if (index !== -1) {
    return users.splice(index, 1)[0];
  }
};

// getUser function
const getUser = id => {
  return users.find(user => user.id === id);
};

// getUsersInRoom() function
const getUsersInRoom = room => {
  return users.filter(user => user.room === room.trim().toLowerCase());
};

module.exports = { addUser, removeUser, getUser, getUsersInRoom };
