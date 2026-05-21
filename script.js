const ROWS = 6;
const COLS = 7;
const PLAYER = 1; // Red
const AI = 2; // Yellow
const EMPTY = 0;

let board = [];
let currentPlayer = PLAYER;
let gameStatus = 'Not Started'; // Ongoing, AI Wins, User Wins, Draw

// DOM Elements
const boardEl = document.getElementById('board');
const startBtn = document.getElementById('start-btn');
const gameArea = document.getElementById('game-area');
const turnIndicator = document.getElementById('turn-indicator');

// Initialize Game
startBtn.addEventListener('click', startGame);

function startGame() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    gameStatus = 'Ongoing';
    
    // Randomly decide who goes first
    currentPlayer = Math.random() < 0.5 ? PLAYER : AI;
    
    startBtn.style.display = 'none';
    gameArea.classList.remove('hidden');
    
    createBoardUI();
    updateUI();
    
    if (currentPlayer === AI) {
        setTimeout(makeAIMove, 500);
    }
}

function createBoardUI() {
    boardEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            cell.addEventListener('click', () => handleUserClick(c));
            boardEl.appendChild(cell);
        }
    }
}

function updateUI() {
    // Update Board Visuals
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
            cell.classList.remove('player-1', 'player-2', 'occupied');
            if (board[r][c] === PLAYER) {
                cell.classList.add('player-1', 'occupied');
            } else if (board[r][c] === AI) {
                cell.classList.add('player-2', 'occupied');
            }
        }
    }

    // Update Turn Indicator
    if (gameStatus === 'Ongoing') {
        turnIndicator.textContent = currentPlayer === PLAYER ? "¡Tu Turno!" : "ClaudIA está pensando...";
        turnIndicator.style.color = currentPlayer === PLAYER ? "var(--red-player)" : "var(--yellow-ai)";
    } else {
        turnIndicator.textContent = `Fin del Juego: ${gameStatus}`;
        turnIndicator.style.color = "white";
        startBtn.style.display = 'inline-block';
        startBtn.textContent = 'Jugar de Nuevo';
    }

}

function handleUserClick(col) {
    if (gameStatus !== 'Ongoing' || currentPlayer !== PLAYER) return;
    
    if (dropToken(col, PLAYER)) {
        if (checkWin(PLAYER)) {
            gameStatus = 'User Wins';
        } else if (isBoardFull()) {
            gameStatus = 'Draw';
        } else {
            currentPlayer = AI;
            updateUI();
            setTimeout(makeAIMove, 800); // Simulate thinking delay
            return;
        }
        updateUI();
    }
}

function dropToken(col, player) {
    // Find lowest available row in column
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][col] === EMPTY) {
            board[r][col] = player;
            return true;
        }
    }
    return false; // Column full
}

function removeToken(col) {
    for (let r = 0; r < ROWS; r++) {
        if (board[r][col] !== EMPTY) {
            board[r][col] = EMPTY;
            return;
        }
    }
}

function isBoardFull() {
    return board[0].every(cell => cell !== EMPTY);
}

// Check if a player has won
function checkWin(player) {
    // Horizontal
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (board[r][c] === player && board[r][c+1] === player && board[r][c+2] === player && board[r][c+3] === player) {
                return true;
            }
        }
    }
    // Vertical
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === player && board[r+1][c] === player && board[r+2][c] === player && board[r+3][c] === player) {
                return true;
            }
        }
    }
    // Diagonal (Down-Right)
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (board[r][c] === player && board[r+1][c+1] === player && board[r+2][c+2] === player && board[r+3][c+3] === player) {
                return true;
            }
        }
    }
    // Diagonal (Up-Right)
    for (let r = 3; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (board[r][c] === player && board[r-1][c+1] === player && board[r-2][c+2] === player && board[r-3][c+3] === player) {
                return true;
            }
        }
    }
    return false;
}

// AI LOGIC - HEURISTICS
function makeAIMove() {
    if (gameStatus !== 'Ongoing') return;
    
    let selectedCol = -1;

    // 1. WIN: Check if AI can win immediately
    for (let c = 0; c < COLS; c++) {
        if (board[0][c] === EMPTY) {
            dropToken(c, AI);
            if (checkWin(AI)) {
                selectedCol = c;
                removeToken(c);
                break;
            }
            removeToken(c);
        }
    }

    // 2. BLOCK: Check if User can win, then block
    if (selectedCol === -1) {
        for (let c = 0; c < COLS; c++) {
            if (board[0][c] === EMPTY) {
                dropToken(c, PLAYER);
                if (checkWin(PLAYER)) {
                    selectedCol = c;
                    removeToken(c);
                    break;
                }
                removeToken(c);
            }
        }
    }

    // 3. STRATEGY: Prefer center columns (3, 4, 5 -> indices 2, 3, 4)
    if (selectedCol === -1) {
        const centerPreferences = [3, 2, 4, 1, 5, 0, 6]; // Index 3 is Column 4
        for (let c of centerPreferences) {
            if (board[0][c] === EMPTY) {
                selectedCol = c;
                break;
            }
        }
    }

    // Fallback if full
    if (selectedCol === -1) {
        for(let c=0; c<COLS; c++) {
            if(board[0][c] === EMPTY) { 
                selectedCol = c; 
                break;
            }
        }
    }

    // Execute Move
    dropToken(selectedCol, AI);

    if (checkWin(AI)) {
        gameStatus = 'AI Wins';
    } else if (isBoardFull()) {
        gameStatus = 'Draw';
    } else {
        currentPlayer = PLAYER;
    }
    
    updateUI();
}
