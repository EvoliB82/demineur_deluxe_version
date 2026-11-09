from cell import Cell
from board import Board

class Game():
    def __init__(self, difficulty : str) -> None:
        """
        Starts the game
        """
        if difficulty == "easy":
            self.board = Board(10,10,5)
        elif difficulty == "medium":
            self.board = Board(15,15,10)
        elif difficulty == "hard":
            self.board = Board(20, 30, 15)
        else:
             raise ValueError("Difficulty not defined")
        self.game_over = False
        self.won = False
        self.board.place_mines()
        self.board.calculate_all_neighbors()

    def reveal(self, row : int, col : int) -> None:
        """
        Handles the reveal of a cell
        """
        if not self.game_over:
            current = self.board.grid[row][col]
            if not(current.is_revealed or current.is_flagged):
                current.reveal()
                if current.is_mine:
                    self.game_over = True
                    self.won = False
    
    def toggle_flag(self, row : int, col : int) -> None:
        """
        toggles the flag on the cell
        """
        if not self.game_over:
            current = self.board.grid[row][col]
            current.toggle_flag()

    def reveal_area(self, row : int, col : int) -> None:
        current = self.board.grid[row][col]
        if current.is_revealed or current.is_flagged:
            return None
        current.is_revealed = True
        if current.neighbor_mines == 0:
            neighbors, cells = self.board.get_neighbors(row, col)
            for cell, (r,c) in zip(neighbors, cells):
                self.reveal_area(r,c)


            


                


