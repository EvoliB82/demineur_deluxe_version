
from flask import Blueprint, current_app, jsonify, request, render_template
from game.game import Game

from database import (
    increment_games_played,
    increment_games_won,
    add_coins,
    get_stats,
    get_shop_items,
    get_inventory,
    get_equipped_items,
    buy_item,
    equip_item
)

game_bp = Blueprint("game", __name__)

COINS_REWARDS = {
    "easy": 10,
    "medium": 20,
    "hard": 30
}


def get_game():
    return current_app.config["GAME"]


def check_victory(was_won):
    game = get_game()

    if not was_won and game.won:
        increment_games_won()

        reward = COINS_REWARDS.get(game.difficulty.lower(), 10)
        add_coins(reward)


@game_bp.route("/hello")
def hello():
    print("Hello")
    return f"Hello difficulty : {get_game().difficulty}"


@game_bp.route("/reveal", methods=["POST"])
def reveal():
    game = get_game()
    was_won = game.won

    data = request.get_json()
    r = data["row"]
    c = data["col"]

    game.reveal(r, c)
    check_victory(was_won)

    return jsonify({"success": True})


@game_bp.route("/toggle-flag", methods=["POST"])
def flag():
    game = get_game()
    was_won = game.won

    data = request.get_json()
    r = data["row"]
    c = data["col"]

    game.toggle_flag(r, c)
    check_victory(was_won)

    return jsonify({"success": True})


@game_bp.route("/test")
def test():
    game = get_game()
    grid = game.board.grid
    grid_data = []

    for i in range(game.board.height):
        row_data = []

        for j in range(game.board.width):
            cell = grid[i][j]

            row_data.append({
                "revealed": cell.is_revealed,
                "flagged": cell.is_flagged,
                "neighbor_mines": cell.neighbor_mines if cell.is_revealed else None,
                "is_mine": cell.is_mine if game.game_over else None,
            })

        grid_data.append(row_data)

    return jsonify(grid_data)


@game_bp.route("/test-victory")
def victory():
    data = {
        "victory": get_game().won,
        "GO": get_game().game_over
    }

    return jsonify(data)


@game_bp.route("/board-info")
def info():
    grid = get_game().board

    data = {
        "width": grid.width,
        "height": grid.height,
        "mine_count": grid.mine_count
    }

    return jsonify(data)


@game_bp.route("/")
def index():
    return render_template("index.html")


@game_bp.route("/new-game", methods=["POST"])
def new_game():
    data_js = request.get_json()

    current_app.config["GAME"] = Game(data_js["difficulty"])
    grid = get_game().board

    increment_games_played()

    data = {
        "height": grid.height,
        "width": grid.width
    }

    return jsonify(data)


# -----------------------------------
# SHOP
# -----------------------------------

@game_bp.route("/shop")
def shop():
    stats = get_stats()

    return jsonify({
        "items": [
            {
                "id": item[0],
                "name": item[1],
                "category": item[2],
                "price": item[3]
            }
            for item in get_shop_items()
        ],
        "inventory": [
            {
                "id": item[0],
                "name": item[1],
                "category": item[2],
                "price": item[3],
                "purchase_at": item[4],
                "equipped": bool(item[5])
            }
            for item in get_inventory()
        ],
        "equipped": [
            {
                "id": item[0],
                "name": item[1],
                "category": item[2]
            }
            for item in get_equipped_items()
        ],
        "coins": stats[3]
    })


@game_bp.route("/shop/buy", methods=["POST"])
def shop_buy():
    data = request.get_json()
    item_id = data.get("item_id")

    if not isinstance(item_id, int):
        return jsonify({"success": False, "reason": "invalid_item_id"}), 400

    result = buy_item(item_id)

    return jsonify(result)


@game_bp.route("/shop/equip", methods=["POST"])
def shop_equip():
    data = request.get_json()
    item_id = data.get("item_id")

    if not isinstance(item_id, int):
        return jsonify({"success": False, "reason": "invalid_item_id"}), 400

    success = equip_item(item_id)

    return jsonify({"success": success})


@game_bp.route("/stats")
def stats():
    data = get_stats()

    return jsonify({
        "games_played": data[1],
        "games_won": data[2],
        "coins": data[3]
    })

