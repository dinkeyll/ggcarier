// Main menu logic: create lobby and set default state.

const STORAGE_KEY = "csCareerState";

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

const createLobbyButton = document.getElementById("createLobby");

const ensureState = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
  }
};

createLobbyButton.addEventListener("click", () => {
  ensureState();
  window.location.href = "/lobby.html";
});
