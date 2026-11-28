import { playSfx, startMusic } from "./audio.js";

import {
    getBoardInfo,
    getShop,
    buyShopItem,
    equipShopItem,
    getStats
} from "./api.js";

import { generateBoard, updateBoard, loadSkins } from "./board.js";
import { newGame, checkVictory } from "./game.js";
import { startTimer, resetTimer } from "./timer.js";

let musicStarted = false;

function initializeAudio() {
    if (musicStarted) return;

    musicStarted = true;
    startMusic();
}

document.addEventListener("pointerdown", initializeAudio);
document.addEventListener("keydown", initializeAudio);
// --------------------------------------------------
// DEMINEUR
// --------------------------------------------------

const board = document.getElementById("board");
const easy = document.getElementById("easy");
const medium = document.getElementById("medium");
const hard = document.getElementById("hard");
const victory = document.getElementById("victory");
const mine = document.getElementById("mine_count");
const time = document.getElementById("time");
const flagsRemaining = document.getElementById("flags-remaining");


function startTimerIfNeeded() {
    startTimer(time);
}


getBoardInfo().then(data => {
    generateBoard(
        data.width,
        data.height,
        board,
        victory,
        mine,
        startTimerIfNeeded,
        checkVictory
    );

    updateBoard(board);
    checkVictory(victory);
});


function selectDifficulty(selected) {
    easy.classList.remove("active");
    medium.classList.remove("active");
    hard.classList.remove("active");

    selected.classList.add("active");
}


selectDifficulty(easy);


easy.addEventListener("click", () => {
    resetTimer(time);
    selectDifficulty(easy);
    newGame("easy", board, victory, mine, startTimerIfNeeded, checkVictory);
});


medium.addEventListener("click", () => {
    resetTimer(time);
    selectDifficulty(medium);
    newGame("medium", board, victory, mine, startTimerIfNeeded, checkVictory);
});


hard.addEventListener("click", () => {
    resetTimer(time);
    selectDifficulty(hard);
    newGame("hard", board, victory, mine, startTimerIfNeeded, checkVictory);
});


// --------------------------------------------------
// NAVIGATION GAME / SHOP
// --------------------------------------------------

const gameContainer = document.getElementById("game-container");
const shop = document.getElementById("shop");

const gameButton = document.getElementById("game-button");
const shopButton = document.getElementById("shop-button");


gameButton.addEventListener("click", () => {
    gameContainer.hidden = false;
    shop.hidden = true;

    gameContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

shopButton.addEventListener("click", () => {
    gameContainer.hidden = true;
    shop.hidden = false;

    loadShop();

    shop.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// --------------------------------------------------
// SHOP
// --------------------------------------------------

const shopCoins = document.getElementById("shop-coins");
const shopItems = document.getElementById("shop-items");
const categoryButtons = document.querySelectorAll(".shop-category");

let currentCategory = "tile";
let shopData = null;


// Message du shop
const shopMessage = document.createElement("p");
shopMessage.id = "shop-message";
shopItems.before(shopMessage);

const coinCount = document.getElementById("coin-count");

function updateCoins(coins) {
    coinCount.textContent = `Coins: ${coins}`;
    shopCoins.textContent = `Coins: ${coins}`;
}

getStats().then(data => {
    updateCoins(data.coins);
});

window.addEventListener("stats-updated", event => {
    updateCoins(event.detail.coins);
});


function showShopMessage(message) {
    shopMessage.textContent = message;
}


// Chargement des données
function loadShop() {
    getShop()
        .then(data => {
            shopData = data;

            updateCoins(data.coins);

            displayShopItems();
        })
        .catch(error => {
            console.error("Shop loading error:", error);
            showShopMessage("Unable to load the shop.");
        });
}


// Sélection d'une catégorie
categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentCategory = button.dataset.category;

        categoryButtons.forEach(category => {
            category.classList.remove("active");
        });

        button.classList.add("active");

        displayShopItems();
    });
});


// Affichage des articles
function displayShopItems() {
    if (!shopData) return;

    shopItems.replaceChildren();

    const items = shopData.items.filter(item => {
        return item.category === currentCategory;
    });

    const ownedIds = shopData.inventory.map(item => item.id);

    const equippedIds = shopData.equipped.map(item => item.id);

    items.forEach(item => {
        const container = document.createElement("div");
        container.classList.add("shop-item");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = item.price === 0
            ? "Free"
            : `${item.price} coins`;

        const button = document.createElement("button");
        button.type = "button";

        const owned = ownedIds.includes(item.id);
        const equipped = equippedIds.includes(item.id);

        if (equipped) {
            button.textContent = "Equipped";
            button.disabled = true;
        }

        else if (owned) {
            button.textContent = "Equip";

            button.addEventListener("click", () => {
                equipItem(item.id);
            });
        }

        else {
            button.textContent = "Buy";

            if (shopData.coins < item.price) {
                button.disabled = true;
            }

            button.addEventListener("click", () => {
                buyItem(item.id);
            });
        }

        container.append(name, price, button);
        shopItems.appendChild(container);
    });
}


// --------------------------------------------------
// ACHAT
// --------------------------------------------------

function buyItem(itemId) {
    buyShopItem(itemId)
        .then(data => {
            if (!data.success) {
                if (data.reason === "insufficient_coins") {
                    showShopMessage("Not enough coins!");
                }

                else if (data.reason === "already_owned") {
                    showShopMessage("You already own this item.");
                }

                else {
                    showShopMessage("Purchase failed.");
                }

                return;
            }

            showShopMessage("Purchase successful!");
            playSfx("purchase");
            loadShop();
        })
        .catch(error => {
            console.error("Purchase error:", error);
            showShopMessage("Purchase failed.");
        });
}


// --------------------------------------------------
// EQUIPEMENT
// --------------------------------------------------

function equipItem(itemId) {
    equipShopItem(itemId)
        .then(data => {
            if (!data.success) {
                showShopMessage("Unable to equip this item.");
                return;
            }

            showShopMessage("Item equipped!");
            playSfx("equip");
            loadShop();

            loadSkins(board).then(() => {
                updateBoard(board);
            });
        })
        .catch(error => {
            console.error("Equip error:", error);
            showShopMessage("Equipment failed.");
        });
}


// Catégorie sélectionnée par défaut
categoryButtons.forEach(button => {
    if (button.dataset.category === currentCategory) {
        button.classList.add("active");
    }
});
