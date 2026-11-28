
import { playSfx } from "./audio.js";

import {
    getBoardInfo,
    getBoard,
    revealCell,
    toggleFlag,
    testVictory,
    getShop
} from "./api.js";

let activeSkins = {
    tile: 4,
    board: 5,
    bomb: 8,
    flag: 11
};

const bombSymbols = {
    8: "💣",
    9: "☠️",
    10: "☢️"
};

const flagSymbols = {
    11: "🚩",
    12: "🏴‍☠️",
    13: "🚩"
};


// Récupère les skins équipés depuis SQLite
export function loadSkins(board) {
    return getShop().then(data => {
        applySkins(board, data.equipped);
        return data.equipped;
    });
}


// Applique les équipements au plateau
export function applySkins(board, equipped) {
    activeSkins = {
        tile: 4,
        board: 5,
        bomb: 8,
        flag: 11
    };

    equipped.forEach(item => {
        if (item.category in activeSkins) {
            activeSkins[item.category] = item.id;
        }
    });

    board.classList.remove(
        "board-skin-5",
        "board-skin-6",
        "board-skin-7"
    );

    board.classList.add(`board-skin-${activeSkins.board}`);

    board.querySelectorAll(".cell").forEach(cell => {
        cell.classList.remove(
            "skin-tile-1",
            "skin-tile-2",
            "skin-tile-3",
            "skin-tile-4"
        );

        cell.classList.add(`skin-tile-${activeSkins.tile}`);
    });
}


// Génère le plateau
export function generateBoard(width, height, board, victory, mine, startTimerIfNeeded, checkVictory) {
    board.replaceChildren();
    board.style.display = "grid";

    const cellSize = width === 10 ? "40px" : width === 15 ? "30px" : "22px";

    board.style.gridTemplateColumns = `repeat(${width}, ${cellSize})`;
    board.style.width = "min(100%, 900px)";

    victory.textContent = "In Game";

    getBoardInfo().then(data => {
        mine.textContent = `${data.mine_count} mines on the board`;

        const flagsRemaining = document.getElementById("flags-remaining");
        flagsRemaining.textContent = `Flags: ${data.mine_count}`;
    });

    loadSkins(board).catch(error => {
        console.error("Skin loading error:", error);
    });

    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            const cell = document.createElement("button");

            cell.className = "cell";
            cell.id = `cell-${i}-${j}`;

            board.appendChild(cell);

            cell.addEventListener("click", () => {
                startTimerIfNeeded();

                revealCell(i, j).then(() => {
                    updateBoard(board);
                    playSfx("reveal");
                    checkVictory(victory);
                });
            });

            cell.addEventListener("contextmenu", event => {
                event.preventDefault();

                getBoard().then(data => {
                    const wasFlagged = data[i][j].flagged;

                    toggleFlag(i, j).then(() => {
                        updateBoard(board);
                        playSfx(wasFlagged ? "unflag" : "flag");
                        checkVictory(victory);
                    });
                });
            });
        }
    }
}


// Actualise visuellement le plateau
export function updateBoard(board) {
    Promise.all([getBoard(), testVictory(), getBoardInfo()])
        .then(([data, game, info]) => {
            const gameOver = game.GO;
            let flagsPlaced = 0;

            for (let i = 0; i < data.length; i++) {
                for (let j = 0; j < data[i].length; j++) {
                    const cell = board.children[i * data[i].length + j];
                    const cellData = data[i][j];

                    if (cellData.flagged) {
                        flagsPlaced++;
                    }

                    if (gameOver && cellData.flagged) {
                        if (cellData.is_mine) {
                            if (!cell.dataset.explosionPlayed) {
                                playSfx("explosion");
                                cell.dataset.explosionPlayed = "true";
                            }

                            cell.textContent = bombSymbols[activeSkins.bomb] || "💣";
                            cell.className = "cell revealed mine";
                        } else {
                            cell.textContent = "✕";
                            cell.className = "cell revealed flag-wrong";
                        }
                    } else if (cellData.revealed) {
                        if (cellData.is_mine) {
                            cell.textContent = bombSymbols[activeSkins.bomb] || "💣";
                            cell.className = "cell revealed mine";
                        } else {
                            const number = cellData.neighbor_mines;

                            cell.textContent = number || "";
                            cell.className = "cell revealed";

                            if (number > 0) {
                                cell.classList.add(`number-${number}`);
                            }
                        }
                    } else {
                        cell.className = "cell";

                        if (cellData.flagged) {
                            cell.textContent = flagSymbols[activeSkins.flag] || "🚩";
                        } else {
                            cell.textContent = "";
                        }
                    }

                    cell.classList.add(`skin-tile-${activeSkins.tile}`);

                    cell.disabled = cellData.revealed || gameOver;
                }
            }

            const flagsRemaining = document.getElementById("flags-remaining");
            flagsRemaining.textContent = `Flags: ${info.mine_count - flagsPlaced}`;
        });
}
