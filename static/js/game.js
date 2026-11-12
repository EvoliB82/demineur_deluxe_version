const board = document.getElementById("board");

function generateBoard(width, height) {
  board.replaceChildren();
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++){
      const cell = document.createElement("button");
      cell.className = 'cell';
      cell.id = `cell-${i}-${j}`;
      cell.textContent = `Cell with (${i};${j}) as coordinates`;
      board.appendChild(cell);
      cell.addEventListener("click", () => {
    fetch("/reveal", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            row: i,
            col: j
        })
    });
});
    }
  }
}

fetch("/board-info").then(response => response.json()).then(data => {
    });
function updateBoard(i,j) {
  const cell = baord.getElementById(`cell-${i}-${j}`);
  fetch("/test").then(response => response.json()).then(data => {
      if (data.is_revealed) {
        cell.textContext = data.mine_count
        cell.disabled
      }
    });
  
}

