// Lobby logic: load saved state, render teams, and communicate with the server.

const STORAGE_KEY = "csCareerState";
const socket = io();

const mapSelect = document.getElementById("mapSelect");
const roundsInput = document.getElementById("roundsInput");
const rulesSelect = document.getElementById("rulesSelect");
const teamsContainer = document.getElementById("teamsContainer");
const matchLog = document.getElementById("matchLog");
const matchResult = document.getElementById("matchResult");
const matchJson = document.getElementById("matchJson");

const startMatchButton = document.getElementById("startMatch");
const resetProgressButton = document.getElementById("resetProgress");

const defaultState = {
  map: "de_dust2",
  rounds: 30,
  rules: "classic",
  teams: [
    {
      name: "Team A",
      players: [
        { name: "Player1", aim: 80, teamwork: 70, reaction: 75 },
        { name: "Player2", aim: 74, teamwork: 82, reaction: 69 },
        { name: "Player3", aim: 78, teamwork: 64, reaction: 88 },
        { name: "Player4", aim: 70, teamwork: 76, reaction: 72 },
        { name: "Player5", aim: 85, teamwork: 73, reaction: 77 }
      ]
    },
    {
      name: "Team B",
      players: [
        { name: "Player6", aim: 79, teamwork: 71, reaction: 74 },
        { name: "Player7", aim: 75, teamwork: 67, reaction: 80 },
        { name: "Player8", aim: 77, teamwork: 70, reaction: 73 },
        { name: "Player9", aim: 82, teamwork: 65, reaction: 68 },
        { name: "Player10", aim: 76, teamwork: 74, reaction: 79 }
      ]
    }
  ],
  money: 800,
  upgrades: []
};

const loadState = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    saveState(defaultState);
    return defaultState;
  }
  return JSON.parse(saved);
};

const saveState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const renderTeams = (teams) => {
  teamsContainer.innerHTML = "";

  teams.forEach((team) => {
    const teamEl = document.createElement("div");
    teamEl.className = "team";

    teamEl.innerHTML = `
      <h3>${team.name}</h3>
      <table class="player-list">
        <thead>
          <tr>
            <th>Игрок</th>
            <th>Aim</th>
            <th>Teamwork</th>
            <th>Reaction</th>
          </tr>
        </thead>
        <tbody>
          ${team.players
            .map(
              (player) => `
              <tr>
                <td>${player.name}</td>
                <td>${player.aim}</td>
                <td>${player.teamwork}</td>
                <td>${player.reaction}</td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table>
    `;

    teamsContainer.appendChild(teamEl);
  });
};

const setFormValues = (state) => {
  mapSelect.value = state.map;
  roundsInput.value = state.rounds;
  rulesSelect.value = state.rules;
};

const buildMatchJson = (state) => ({
  map: state.map,
  rounds: state.rounds,
  teams: state.teams
});

const updateMatchJson = (state) => {
  matchJson.textContent = JSON.stringify(buildMatchJson(state), null, 2);
};

const updateStateFromForm = (state) => {
  return {
    ...state,
    map: mapSelect.value,
    rounds: Number(roundsInput.value),
    rules: rulesSelect.value
  };
};

const resetMatchUi = () => {
  matchLog.textContent = "";
  matchResult.textContent = "Матч еще не стартовал.";
};

const state = loadState();
setFormValues(state);
renderTeams(state.teams);
updateMatchJson(state);

mapSelect.addEventListener("change", () => {
  const updated = updateStateFromForm(loadState());
  saveState(updated);
  updateMatchJson(updated);
});

roundsInput.addEventListener("change", () => {
  const updated = updateStateFromForm(loadState());
  saveState(updated);
  updateMatchJson(updated);
});

rulesSelect.addEventListener("change", () => {
  const updated = updateStateFromForm(loadState());
  saveState(updated);
  updateMatchJson(updated);
});

startMatchButton.addEventListener("click", () => {
  const current = updateStateFromForm(loadState());
  saveState(current);
  resetMatchUi();

  // Send match config to the server for simulation.
  socket.emit("start_match", current);
});

resetProgressButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
});

socket.on("match_log", (entry) => {
  matchLog.textContent += `${entry}\n`;
});

socket.on("match_complete", (result) => {
  matchResult.textContent = `Счет: ${result.score} | MVP: ${result.mvp}`;
});
