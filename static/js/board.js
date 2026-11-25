import { getBoardInfo, getBoard, revealCell, toggleFlag} from "./api.js";


export function generateBoard(width, height, board, victory, mine, startTimerIfNeeded, checkVictory) {
  board.replaceChildren();
  board.style.display = "grid";
  board.style.gridTemplateColumns = `repeat(${width}, 2rem)`;
  victory.textContent = "In Game";
  getBoardInfo().then(data => {
    mine.textContent = `${data.mine_count} mines on the board`;
  });
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const cell = document.createElement("button");
      cell.className = "cell";
      cell.id = `cell-${i}-${j}`;
      board.appendChild(cell);
      cell.addEventListener("click", () => {
    startTimerIfNeeded();
    revealCell(i, j).then(response => {
          updateBoard(board);
          checkVictory(victory);
        });
      });
      cell.addEventListener("contextmenu", (event) => {
          event.preventDefault();


    toggleFlag(i, j).then(response => {
            updateBoard(board);
            checkVictory(victory);
          });
      });
    }
  }
} 


export function updateBoard(board) {
getBoard().then(data => {
      for (let i = 0; i < data.length; i++) {
        for (let j = 0; j < data[i].length; j++) {
          const cell = board.children[i * data[i].length + j];
          const cellData = data[i][j];
          if (cellData.revealed) {
            if (cellData.is_mine) {
              cell.textContent = "💣";
              cell.className = "cell revealed mine";
            } else {
              cell.textContent = cellData.neighbor_mines || "";
              cell.className = "cell revealed";
            }
            cell.disabled = true;
          } else {
            if (cellData.flagged){
              cell.textContent = "🚩"
            }
            else{
              cell.textContent = ""; 
            }
          }
        }
      }
    });
}