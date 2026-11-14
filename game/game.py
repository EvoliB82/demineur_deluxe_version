from .board import Board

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
        self.difficulty = difficulty
        self.board.place_mines()
        self.board.calculate_all_neighbors()
    
    def reveal_area(self, row : int, col : int) -> None:
        current = self.board.grid[row][col]
        if current.is_revealed or current.is_flagged:
            return None
        print(row, col, current.neighbor_mines)
        current.reveal()
        if current.neighbor_mines == 0:
            neighbors, cells = self.board.get_neighbors(row, col)
            for cell, (r,c) in zip(neighbors, cells):
                if self.board.is_possible(r,c):
                    self.reveal_area(r,c)
        print("Cases révélées :", sum(
            cell.is_revealed
            for row in self.board.grid
            for cell in row
            ))
    
    def victory(self):
        ok = 0
        maxi = (self.board.width* self.board.height) - self.board.mine_count
        for i in range(self.board.height):
            for j in range(self.board.width):
                if not (self.board.grid[i][j].is_mine) and self.board.grid[i][j].is_revealed:
                    ok += 1
        if ok == maxi:
            self.won = True
            self.game_over = True

    def reveal(self, row : int, col : int) -> None:
        """
        Handles the reveal of a cell
        """
        if not (self.game_over) and self.board.is_possible(row, col):
            current = self.board.grid[row][col]
            if not(current.is_revealed or current.is_flagged):
                if current.is_mine:
                    current.reveal()
                    self.game_over = True
                    self.won = False
                else:
                    self.reveal_area(row,col)
                    self.victory()
    
    def toggle_flag(self, row : int, col : int) -> None:
        """
        toggles the flag on the cell
        """
        if not (self.game_over) and self.board.is_possible(row, col):
            current = self.board.grid[row][col]
            current.toggle_flag()





            


                


