from flask import Flask, request
from game import Game

app = Flask(__name__)
game = Game("easy")




@app.route("/hello")
def hello():
    return "Hello"

@app.route("/reveal", methods=["POST"])
def reveal():
    data = request.get_json()
    r = data["row"]
    c = data["col"]
    
    game.reveal(r,c)
    print(r,c)
    return "Données reçues", 200

if __name__ == "__main__":
    app.run(debug=True)

