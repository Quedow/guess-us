const express = require('express');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.static(path.join(__dirname, 'build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

const PORT = process.env.PORT || 5000;
const MAX_PLAYERS_PER_LOBBY = 2;
const lobbies = [];
const customLobbies = [];

io.on('connection', (socket) => {
  // console.log("New connection: " + socket.id);

  socket.on('play', (classic, id) => {
    const lobby = classic ? joinOrCreateLobby() : joinOrCreateCustomLobby(socket, id); // Join a lobby that already exist or create a new one
    socket.join(lobby.id);
    lobby.players.push({ id: socket.id });
    io.to(lobby.id).emit('playerNb', lobby.players.length);

    if (lobby.players.length >= (lobby.max ?? 2)) {
      io.to(lobby.id).emit('gameStart', true);
    }
    
    socket.on('word', (word) => getWord(socket, lobby, word));
  
    socket.on('disconnect', () => clearLobbies(socket, lobby));
  });
});

function joinOrCreateLobby() {
  let lobby = lobbies.find((l) => l.players.length < l.max);

  if (!lobby) {
    const id = crypto.randomBytes(8).toString('hex');
    lobby = { id: id, max: MAX_PLAYERS_PER_LOBBY, players: [], words: {}, history: [] };
    lobbies.push(lobby);
    
    // console.log("Lobby created: " + lobby.id);
  }

  return lobby;
}

function joinOrCreateCustomLobby(socket, id) {
  let customLobby = customLobbies.find((l) => l.id === id);

  if (!customLobby) {
    const randomId = crypto.randomBytes(4).toString('hex'); // 4 => 8 string characters
    customLobby = { id: randomId, players: [], words: {}, history: [] };
    customLobbies.push(customLobby);
    id = randomId;
    
    // console.log("Custom lobby created: " + customLobby.id);
  }
  
  socket.emit('id', id);
  return customLobby;
}

function getWord(socket, lobby, word) {  
  const validWord = isValidWord(lobby, word);
  if (validWord) {
    lobby.words[socket.id] = word;
  } else {
    io.to(socket.id).emit('error');
  }
  
  // console.log(lobby);

  if (Object.keys(lobby.words).length === lobby.players.length) { // Both players send their word
    emitGuessResult(lobby);
  }
}

function isValidWord(lobby, word) {
  return word.trim().split(' ').length === 1 && !lobby.history.includes(word);
}

function emitGuessResult(lobby) {
  const playerIds = Object.keys(lobby.words);
  const playerWords = playerIds.map(playerId => lobby.words[playerId]);

  const match = playerWords.every(word => word.toLowerCase().trim() === playerWords[0].toLowerCase().trim());
  
  playerIds.forEach(playerId => {
    io.to(playerId).emit('guessResult', [...playerWords].join(", "), match);
  });

  lobby.history.push(...playerWords);
  lobby.words = {};
}


function clearLobbies(socket, lobby) {
  // console.log("Disconnection: " + socket.id);
  
  // Remove the player from the lobby
  const index = lobby.players.findIndex((p) => p.id === socket.id);
  if (index !== -1) {
    lobby.players.splice(index, 1);
  }

  // Delete the lobby if empty
  if (lobby.players.length === 0) {
    const lobbyIndex = lobbies.findIndex((l) => l.id === lobby.id);
    const customLobbyIndex = customLobbies.findIndex((l) => l.id === lobby.id);
  
    if (lobbyIndex !== -1) {
      lobbies.splice(lobbyIndex, 1);
    } else if (customLobbyIndex !== -1) {
      customLobbies.splice(customLobbyIndex, 1);
    }
  } else {
    // Check if the lobby is not empty before emitting events
    if (lobby.players.length < (lobby.max ?? 2)) {
      io.to(lobby.id).emit('gameStart', false);
    }

    io.to(lobby.id).emit('playerNb', lobby.players.length);
  }
}

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
