import { getBoardInfo} from "./api.js";
import { generateBoard, updateBoard} from "./board.js";
import { newGame, checkVictory} from "./game.js";
import { startTimer, resetTimer} from "./timer.js";


const board = document.getElementById("board");
const easy = document.getElementById("easy");
const medium = document.getElementById("medium");
const hard = document.getElementById("hard");
const victory = document.getElementById("victory");
const mine = document.getElementById("mine_count");
const time = document.getElementById("time");


function startTimerIfNeeded() {
    startTimer(time);
}


import { generateBoard, updateBoard } from "./board.js";

getBoardInfo().then(data => {
    generateBoard(data.width, data.height, board, victory, mine, startTimerIfNeeded, checkVictory);
    updateBoard(board);
    checkVictory(victory);
});

easy.addEventListener("click", () => {
    resetTimer(time);
    newGame("easy", board, victory, mine, startTimerIfNeeded, checkVictory);
});

medium.addEventListener("click", () => {
    resetTimer(time);
    newGame("medium", board, victory, mine, startTimerIfNeeded, checkVictory);
});

hard.addEventListener("click", () => {
    resetTimer(time);
    newGame("hard", board, victory, mine, startTimerIfNeeded, checkVictory);
});

