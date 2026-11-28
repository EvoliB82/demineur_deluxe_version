from flask import Flask
from game.game import Game
from routes.game_routes import game_bp
from database import init_db, get_stats, init_shop, get_shop_items

app = Flask(__name__)
game = Game("easy")
app.config["GAME"] = game

app.register_blueprint(game_bp)
init_db()
init_shop()
if __name__ == "__main__":
    app.run(debug=True)


