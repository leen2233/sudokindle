from flask import Flask, render_template, request, jsonify, session
import requests
import json

app = Flask(__name__)
app.secret_key = 'sudoku_secret_key_for_kindle'

# Default difficulty
DIFFICULTY_DEFAULT = 'easy'

# Sudoku API endpoint
SUDOKU_API_URL = "https://you-do-sudoku-api.vercel.app/api"

def get_sudoku(difficulty=DIFFICULTY_DEFAULT):
    """Fetch a sudoku puzzle from the API"""
    try:
        body = {
            "difficulty": difficulty,
            "solution": True,
            "array": True
        }
        headers = {"Content-Type": "application/json"}
        response = requests.post(SUDOKU_API_URL, json=body, headers=headers)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"Error fetching sudoku: {e}")
        return None

@app.route('/')
def index():
    """Render the main page with difficulty selection"""
    return render_template('index.html')

@app.route('/play')
def play():
    """Render the game page"""
    difficulty = request.args.get('difficulty', DIFFICULTY_DEFAULT)
    sudoku_data = get_sudoku(difficulty)

    if not sudoku_data:
        # Fallback to a simple puzzle if API fails
        sudoku_data = {
            "puzzle": [["5","3","0","0","7","0","0","0","0"],
                      ["6","0","0","1","9","5","0","0","0"],
                      ["0","9","8","0","0","0","0","6","0"],
                      ["8","0","0","0","6","0","0","0","3"],
                      ["4","0","0","8","0","3","0","0","1"],
                      ["7","0","0","0","2","0","0","0","6"],
                      ["0","6","0","0","0","0","2","8","0"],
                      ["0","0","0","4","1","9","0","0","5"],
                      ["0","0","0","0","8","0","0","7","9"]],
            "solution": [["5","3","4","6","7","8","9","1","2"],
                        ["6","7","2","1","9","5","3","4","8"],
                        ["1","9","8","3","4","2","5","6","7"],
                        ["8","5","9","7","6","1","4","2","3"],
                        ["4","2","6","8","5","3","7","9","1"],
                        ["7","1","3","9","2","4","8","5","6"],
                        ["9","6","1","5","3","7","2","8","4"],
                        ["2","8","7","4","1","9","6","3","5"],
                        ["3","4","5","2","8","6","1","7","9"]]
        }

    # Store solution in session for checking later
    session['solution'] = sudoku_data['solution']

    return render_template('play.html',
                          puzzle=sudoku_data['puzzle'],
                          difficulty=difficulty)

@app.route('/check_solution', methods=['POST'])
def check_solution():
    """Check if the submitted solution is correct"""
    data = request.get_json()
    board = data.get('board', [])
    solution = session.get('solution', [])

    if not board or not solution:
        return jsonify({'correct': False})

    # Convert board to strings for comparison
    board_strings = [[str(cell) for cell in row] for row in board]

    # Check if board matches solution
    is_correct = board_strings == solution

    return jsonify({'correct': is_correct})

if __name__ == '__main__':
    app.run(debug=True)
