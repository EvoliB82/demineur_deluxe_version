const board = document.getElementById("board");
const new_game = document.getElementById("new_game");

function generateBoard(width, height) {
  board.replaceChildren();
  board.style.display = "grid";
  board.style.gridTemplateColumns = `repeat(${width}, 2rem)`;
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
}   // <- generateBoard se ferme ici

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
}

function newGame() {

}

fetch("/board-info")
  .then(response => response.json())
  .then(data => generateBoard(data.width, data.height));

new_game.addEventListener("click", () => {
  fetch("/new-game", {
    method : "POST"
  })
    .then(response => response.json())
    .then(() => newGame());
})