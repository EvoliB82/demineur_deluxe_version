export function getBoardInfo() {
    return fetch("/board-info")
      .then(response => response.json());
}

export function getBoard() {
    return fetch("/test")
    .then(response => response.json());
}

export function revealCell(row, col) {
    return fetch("/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row: row, col: col }),
    })
    .then(response => response.json())
    .then(data => refreshStats().then(() => data));
}


export function toggleFlag(row, col) {
    return fetch("/toggle-flag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row: row, col: col }),
    })
    .then(response => response.json())
    .then(data => refreshStats().then(() => data));
}

export function newGameRequest(difficulty) {
    return fetch("/new-game", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
            body: JSON.stringify({ difficulty })
            }).then(response => response.json());
}

export function testVictory() {
    return fetch("/test-victory")
        .then(response => response.json());
}


export function getShop() {
    return fetch("/shop")
        .then(response => response.json());
}

export function buyShopItem(itemId) {
    return fetch("/shop/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: itemId })
    }).then(response => response.json());
}

export function equipShopItem(itemId) {
    return fetch("/shop/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_id: itemId })
    }).then(response => response.json());
}

export function getStats() {
    return fetch("/stats")
        .then(response => response.json());
}


function refreshStats() {
    return getStats().then(data => {
        window.dispatchEvent(
            new CustomEvent("stats-updated", {
                detail: data
            })
        );

        return data;
    });
}