// Simple Node.js + Socket.io server for local match hosting.
// It serves static files and simulates rounds on demand.

const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "..", "public")));

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const calculateTeamPower = (players) => {
  if (!players.length) return 1;
  const total = players.reduce(
    (sum, player) => sum + player.aim + player.teamwork + player.reaction,
    0
  );
  return total / players.length;
};

const simulateMatch = ({ map, rounds, teams }) => {
  const targetRounds = clamp(rounds, 1, 60);
  const teamA = teams[0];
  const teamB = teams[1];

  const teamAPower = calculateTeamPower(teamA.players);
  const teamBPower = calculateTeamPower(teamB.players);

  let scoreA = 0;
  let scoreB = 0;

  const playerScores = new Map();
  teamA.players.forEach((player) => playerScores.set(player.name, 0));
  teamB.players.forEach((player) => playerScores.set(player.name, 0));

  const log = [];

  for (let round = 1; round <= targetRounds; round += 1) {
    const roundRollA = teamAPower + Math.random() * 30;
    const roundRollB = teamBPower + Math.random() * 30;
    const winner = roundRollA >= roundRollB ? teamA : teamB;

    if (winner === teamA) {
      scoreA += 1;
    } else {
      scoreB += 1;
    }

    const mvpCandidate = winner.players[Math.floor(Math.random() * winner.players.length)];
    playerScores.set(mvpCandidate.name, playerScores.get(mvpCandidate.name) + 1);

    log.push(
      `Round ${round}: ${winner.name} win (Map: ${map}) | MVP: ${mvpCandidate.name}`
    );
  }

  const sortedMvp = [...playerScores.entries()].sort((a, b) => b[1] - a[1]);
  const mvpName = sortedMvp[0]?.[0] || "Unknown";

  return {
    map,
    rounds: targetRounds,
    score: `${scoreA}:${scoreB}`,
    scoreA,
    scoreB,
    mvp: mvpName,
    log,
  };
};

io.on("connection", (socket) => {
  socket.emit("server_ready", { message: "Server connected" });

  socket.on("start_match", (matchConfig) => {
    const result = simulateMatch(matchConfig);

    result.log.forEach((entry, index) => {
      setTimeout(() => {
        socket.emit("match_log", entry);
      }, index * 200);
    });

    setTimeout(() => {
      socket.emit("match_complete", result);
    }, result.log.length * 200 + 100);
  });
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`CS Career server running on http://localhost:${PORT}`);
});
