from flask import Blueprint, current_app, jsonify, request, render_template
from game.game import Game

game_bp = Blueprint("game", __name__)

def get_game(): 
    return current_app.config["GAME"]


@game_bp.route("/hello")
def hello():
    print("Hello")
    return f"Hello difficulty : {get_game().difficulty}"

@game_bp.route("/reveal", methods=["POST"])
def reveal():
    data = request.get_json()
    r = data["row"]
    c = data["col"]
    
    get_game().reveal(r,c)
    print(r,c)
    print(get_game().board.grid[r][c].is_revealed)
    return "Données reçues", 200

@game_bp.route("/test")
def test():
    grid = get_game().board.grid
    grid_data= []
    for i in range(get_game().board.height):
        row_data = []
        for j in range(get_game().board.width):
            dico = {
                    "revealed" : grid[i][j].is_revealed,
                    "flagged" : grid[i][j].is_flagged,
                    "neighbor_mines" : grid[i][j].neighbor_mines if grid[i][j].is_revealed else None
                }
            row_data.append(dico)
        grid_data.append(row_data)
    return jsonify(grid_data)

@game_bp.route("/test-victory")
def victory():
    data = {
        "victory" : get_game().won,
        "GO" : get_game().game_over
    }
    return jsonify(data)

@game_bp.route("/board-info")
def info():
    grid = get_game().board
    data = {
        "width" : grid.width,
        "height" : grid.height,
        "mine_count" : grid.mine_count
    }
    return jsonify(data)

@game_bp.route("/")
def index():
    return render_template("index.html")

@game_bp.route("/new-game", methods = ["POST"])
def new_game():
    data_js = request.get_json()
    current_app.config["GAME"] = Game(data_js["difficulty"])
    grid = get_game().board
    data = {
        "height" : grid.height,
        "width" : grid.width
    }
    return jsonify(data)
    

