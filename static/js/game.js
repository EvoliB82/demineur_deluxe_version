const board = document.getElementById("board");
const easy = document.getElementById("easy");
const medium = document.getElementById("medium");
const hard = document.getElementById("hard");
const victory = document.getElementById("victory")
const mine = document.getElementById("mine_count");
let timer = null;

function generateBoard(width, height) {
  board.replaceChildren();
  board.style.display = "grid";
  board.style.gridTemplateColumns = `repeat(${width}, 2rem)`;
  victory.textContent = "In Game";
  fetch("/board-info")
  .then(response => response.json())
  .then(data => {
    mine.textContent = data.mine_count;
  }
  );
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const cell = document.createElement("button");
      cell.className = "cell";
      cell.id = `cell-${i}-${j}`;
      board.appendChild(cell);
      cell.addEventListener("click", () => {
        fetch("/reveal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ row: i, col: j }),
        }).then(response => {
          console.log("Réponse du serveur :", response.status);
          updateBoard();
        });
      });
    }
  }
} 

function updateBoard() {
  fetch("/test")
    .then(response => response.json())
    .then(data => {
      for (let i = 0; i < data.length; i++) {
        for (let j = 0; j < data[i].length; j++) {
          const cell = document.getElementById(`cell-${i}-${j}`);
          const cellData = data[i][j];
          if (cellData.revealed) {
            cell.textContent = cellData.neighbor_mines || "";
            cell.className = "cell revealed";
            cell.disabled = true;
          } else {
            cell.textContent = "";
          }
        }
      }
    });
    get_victory();
}

function newGame(difficulty) {
    fetch("/new-game", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ difficulty })
    }).then(response => response.json())
    .then(data => generateBoard(data.width, data.height));

}

fetch("/board-info")
  .then(response => response.json())
  .then(data => {
    generateBoard(data.width, data.height);
  }
  );

function get_victory() {
    fetch("/test-victory")
    .then(response => response.json())
    .then(data => {
      if (data.GO === true) {
        if (data.victory === true){
        victory.textContent = "Victory !";
        }
        else {
          victory.textContent = "Defeat !"
        }
      }
      else {
        victory.textContent = "In Game";
      }
    });
  }

timer = setInterval(() => {

}, 1000);

easy.addEventListener("click", () => newGame("easy"));
medium.addEventListener("click", () => newGame("medium"));
hard.addEventListener("click", () => newGame("hard"));
