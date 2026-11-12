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
    }
  }
}
