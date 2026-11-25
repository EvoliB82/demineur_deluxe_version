import {newGameRequest, testVictory} from "./api.js";
import {generateBoard} from "./board.js";
import {stopTimer} from "./timer.js"

export function newGame(difficulty, board, victory, mine, startTimerIfNeeded, checkVictory) {
    newGameRequest(difficulty).then(data => {
        generateBoard(data.width, data.height, board, victory, mine, startTimerIfNeeded, checkVictory);
    });
}

export function checkVictory(victory) {
  testVictory().then(data => {
      if (data.GO === true) {
        if (data.victory === true){
        stopTimer();
        victory.textContent = "Victory !";
        }
        else {
          victory.textContent = "Defeat !"
          stopTimer();
        }
      }
      else {
        victory.textContent = "In Game";
      }
    });
  }
