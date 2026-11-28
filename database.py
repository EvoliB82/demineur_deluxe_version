
import sqlite3
from pathlib import Path



DB_PATH = Path(__file__).resolve().parent / "data" / "minesweeper.db"

BASE_SKIN_ID = 4


def get_connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")

    return conn



def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS stats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            games_played INTEGER NOT NULL DEFAULT 0,
            games_won INTEGER NOT NULL DEFAULT 0,
            coins INTEGER NOT NULL DEFAULT 0
        );
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS shop_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price INTEGER NOT NULL CHECK(price >= 0)
        );
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_id INTEGER NOT NULL UNIQUE,
            purchase_at TEXT,
            FOREIGN KEY (item_id) REFERENCES shop_items(id)
        );
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS equipped_items (
            category TEXT PRIMARY KEY,
            item_id INTEGER NOT NULL UNIQUE,
            FOREIGN KEY (item_id) REFERENCES inventory(item_id)
        );
    """)

    cursor.execute("""
        INSERT INTO stats (games_played, games_won, coins)
        SELECT 0, 0, 0
        WHERE NOT EXISTS (SELECT 1 FROM stats);
    """)

    conn.commit()
    conn.close()



def init_shop():
    conn = get_connection()
    cursor = conn.cursor()

    items = [
        (1, "Classic Wood", "tile", 20),
        (2, "Classic Stone", "tile", 40),
        (3, "Classic Ocean", "tile", 100),
        (4, "Classic Neon", "tile", 0),


        (5, "Forest", "board", 30),
        (6, "Marble", "board", 60),
        (7, "Galaxy", "board", 120),


        (8, "Classic Bomb", "bomb", 20),
        (9, "Skull", "bomb", 60),
        (10, "Nuclear", "bomb", 120),


        (11, "Classic Flag", "flag", 20),
        (12, "Pirate", "flag", 60),
        (13, "Neon Flag", "flag", 120)
    ]

    cursor.executemany("""
        INSERT OR IGNORE INTO shop_items
        (id, name, category, price)
        VALUES (?, ?, ?, ?);
    """, items)


    cursor.execute("""
        INSERT OR IGNORE INTO inventory (item_id, purchase_at)
        SELECT id, CURRENT_TIMESTAMP
        FROM shop_items
        WHERE id = ?;
    """, (BASE_SKIN_ID,))


    cursor.execute("""
        INSERT OR IGNORE INTO equipped_items (category, item_id)
        SELECT category, id
        FROM shop_items
        WHERE id = ?;
    """, (BASE_SKIN_ID,))

    conn.commit()
    conn.close()



def get_stats():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM stats WHERE id = 1")
    stats = cursor.fetchone()

    conn.close()
    return stats


def increment_games_played():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE stats
        SET games_played = games_played + 1
        WHERE id = 1;
    """)

    conn.commit()
    conn.close()


def increment_games_won():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE stats
        SET games_won = games_won + 1
        WHERE id = 1;
    """)

    conn.commit()
    conn.close()


def add_coins(amount):
    if not isinstance(amount, int) or amount <= 0:
        return False

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE stats
        SET coins = coins + ?
        WHERE id = 1;
    """, (amount,))

    success = cursor.rowcount == 1

    conn.commit()
    conn.close()

    return success



def get_shop_items():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM shop_items
        ORDER BY category, id;
    """)

    items = cursor.fetchall()

    conn.close()
    return items


def get_inventory():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            s.id,
            s.name,
            s.category,
            s.price,
            i.purchase_at,
            CASE WHEN e.item_id IS NULL THEN 0 ELSE 1 END
        FROM inventory AS i
        JOIN shop_items AS s ON s.id = i.item_id
        LEFT JOIN equipped_items AS e ON e.item_id = i.item_id
        ORDER BY s.category, s.id;
    """)

    items = cursor.fetchall()

    conn.close()
    return items


def get_equipped_items():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT s.id, s.name, s.category
        FROM equipped_items AS e
        JOIN shop_items AS s ON s.id = e.item_id;
    """)

    items = cursor.fetchall()

    conn.close()
    return items



def buy_item(item_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("BEGIN IMMEDIATE")

        cursor.execute("""
            SELECT price FROM shop_items
            WHERE id = ?;
        """, (item_id,))

        item = cursor.fetchone()

        if item is None:
            return {"success": False, "reason": "not_found"}

        cursor.execute("""
            SELECT id FROM inventory
            WHERE item_id = ?;
        """, (item_id,))

        if cursor.fetchone() is not None:
            return {"success": False, "reason": "already_owned"}

        price = item[0]

        cursor.execute("""
            SELECT coins FROM stats
            WHERE id = 1;
        """)

        stats = cursor.fetchone()

        if stats is None or stats[0] < price:
            return {"success": False, "reason": "insufficient_coins"}

        cursor.execute("""
            UPDATE stats
            SET coins = coins - ?
            WHERE id = 1;
        """, (price,))

        cursor.execute("""
            INSERT INTO inventory (item_id, purchase_at)
            VALUES (?, CURRENT_TIMESTAMP);
        """, (item_id,))

        conn.commit()

        return {"success": True}

    except sqlite3.Error:
        conn.rollback()
        return {"success": False, "reason": "database_error"}

    finally:
        conn.close()



def equip_item(item_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("BEGIN IMMEDIATE")

        cursor.execute("""
            SELECT s.category
            FROM inventory AS i
            JOIN shop_items AS s ON s.id = i.item_id
            WHERE i.item_id = ?;
        """, (item_id,))

        item = cursor.fetchone()

        if item is None:
            return False

        category = item[0]

        cursor.execute("""
            INSERT INTO equipped_items (category, item_id)
            VALUES (?, ?)
            ON CONFLICT(category)
            DO UPDATE SET item_id = excluded.item_id;
        """, (category, item_id))

        conn.commit()
        return True

    except sqlite3.Error:
        conn.rollback()
        return False

    finally:
        conn.close()
