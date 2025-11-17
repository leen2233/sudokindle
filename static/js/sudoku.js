// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // Game state
  let selectedCell = null;
  let boardState = Array(9)
    .fill()
    .map(() => Array(9).fill(0));
  let fixedCells = Array(9)
    .fill()
    .map(() => Array(9).fill(false));

  // Initialize the game board
  function initBoard() {
    const boardElement = document.getElementById("sudoku-board");
    boardElement.innerHTML = "";

    // Create cells
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.row = row;
        cell.dataset.col = col;

        const value = puzzleData[row][col];
        if (value !== "0") {
          cell.textContent = value;
          cell.classList.add("fixed");
          boardState[row][col] = parseInt(value);
          fixedCells[row][col] = true;
        }

        cell.addEventListener("click", selectCell);
        boardElement.appendChild(cell);
      }
    }
  }

  // Select a cell
  function selectCell(e) {
    if (selectedCell) {
      selectedCell.classList.remove("selected");
    }

    const cell = e.target;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    // Don't allow selection of fixed cells
    if (fixedCells[row][col]) {
      selectedCell = null;
      return;
    }

    cell.classList.add("selected");
    selectedCell = cell;
  }

  // Handle number button clicks
  document.querySelectorAll(".num-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (!selectedCell) return;

      const num = parseInt(btn.dataset.num);
      const row = parseInt(selectedCell.dataset.row);
      const col = parseInt(selectedCell.dataset.col);

      // Clear cell or set number
      if (num === 0) {
        selectedCell.textContent = "";
        boardState[row][col] = 0;
      } else {
        selectedCell.textContent = num;
        boardState[row][col] = num;
      }

      // Check if puzzle is complete
      checkCompletion();
    });
  });

  // Check if puzzle is complete and correct
  function checkCompletion() {
    // Check if all cells are filled
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (boardState[row][col] === 0) {
          return false; // Not complete yet
        }
      }
    }

    // Check if the solution is correct
    if (validateSolution(boardState)) {
      showPopup(true);
    } else {
      showPopup(false);
    }

    return true;
  }

  // Client-side validation
  function validateSolution(board) {
    // Check rows
    for (let row = 0; row < 9; row++) {
      if (!isValidSet(board[row])) {
        return false;
      }
    }

    // Check columns
    for (let col = 0; col < 9; col++) {
      const column = [];
      for (let row = 0; row < 9; row++) {
        column.push(board[row][col]);
      }
      if (!isValidSet(column)) {
        return false;
      }
    }

    // Check 3x3 boxes
    for (let boxRow = 0; boxRow < 3; boxRow++) {
      for (let boxCol = 0; boxCol < 3; boxCol++) {
        const box = [];
        for (let row = boxRow * 3; row < boxRow * 3 + 3; row++) {
          for (let col = boxCol * 3; col < boxCol * 3 + 3; col++) {
            box.push(board[row][col]);
          }
        }
        if (!isValidSet(box)) {
          return false;
        }
      }
    }

    return true;
  }

  // Check if a set of 9 numbers is valid (contains 1-9 each exactly once)
  function isValidSet(set) {
    const sortedSet = [...set].sort();
    for (let i = 0; i < 9; i++) {
      if (sortedSet[i] !== i + 1) {
        return false;
      }
    }
    return true;
  }

  // Show completion popup
  function showPopup(isCorrect) {
    const popup = document.getElementById("completion-popup");
    const message = document.getElementById("popup-message");
    const playAgainBtn = document.getElementById("play-again-btn");

    popup.style.display = "flex";

    if (isCorrect) {
      message.textContent = "Congratulations! You solved the puzzle!";
    } else {
      message.textContent = "Not quite right. Keep trying!";
    }

    playAgainBtn.addEventListener("click", () => {
      popup.style.display = "none";
      // Go back to home or refresh with new puzzle
      window.location.href = "/";
    });
  }

  // Initialize the game
  initBoard();

  // Add click event to document to unfocus cell when clicking outside
  document.addEventListener("click", (e) => {
    if (
      selectedCell &&
      !e.target.classList.contains("cell") &&
      !e.target.classList.contains("num-btn")
    ) {
      selectedCell.classList.remove("selected");
      selectedCell = null;
    }
  });
});
