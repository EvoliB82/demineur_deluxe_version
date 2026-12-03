# 💣 Minesweeper

A modern Minesweeper game built with **Python, Flask, JavaScript, HTML and CSS**.

The project combines the classic Minesweeper gameplay with a progression system, persistent statistics, virtual currency and a customizable shop.

## ✨ Features

### 🎮 Gameplay
- Three difficulty levels: Easy, Medium and Hard.
- Mine detection and flag placement.
- Automatic revealing of empty neighboring cells.
- Victory and defeat detection.
- Game timer and remaining flag counter.

### 🪙 Progression system
- Earn coins by completing games.
- Persistent statistics.
- Track your games and progress using SQLite.

### 🛍️ Shop and customization
- Purchase cosmetic items with in-game coins.
- Unlock and equip different skins.
- Customize tiles, boards, mines and flags.
- Purchased items and equipped skins are saved.

### 🔊 Audio and visual effects
- Background music.
- Sound effects for gameplay actions.
- Victory and defeat sounds.
- Fireworks animation after winning.

## 🛠️ Technologies

| Technology | Usage |
|---|---|
| Python | Backend |
| Flask | Web framework and API |
| SQLite | Database and persistent data |
| JavaScript | Game logic and interactions |
| HTML | Page structure |
| CSS | Styling and animations |

## 🚀 Installation

### Requirements
- Python 3.9 or newer.
- pip.

### 1. Clone the repository

```bash
git clone https://github.com/EvoliB82/demineur_deluxe_version
cd demineur_deluxe_version
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

Activate it:

**Windows**
```bash
.venv\Scripts\activate
```

**Linux / macOS**
```bash
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Launch the application

```bash
python app.py
```

Open your browser and visit:

`http://127.0.0.1:5000`

## 📁 Project structure

The project is organized into separate backend, frontend and database components.

- `app.py` — Flask application entry point.
- `routes/` — Backend routes and API endpoints.
- `static/` — JavaScript, CSS, images and audio assets.
- `templates/` — HTML templates.
- Database files — Persistent game data.

## 💾 Data persistence

The game uses SQLite to store player statistics, coins, purchased items and equipped skins.

Each local installation maintains its own game data.

## 🎯 Project goals

This project was developed to explore:
- Python backend development.
- REST API communication.
- JavaScript modules and asynchronous requests.
- SQL and database persistence.
- Frontend and backend integration.

---

**Have fun playing!** 💣
