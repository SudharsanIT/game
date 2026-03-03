// const { Chess } = require('chess.js'); <-- Idha remove pannidunga

// Idhukku bathila ipdi podunga:
const game = new Chess(); 
const boardEl = document.getElementById('board');
const shoutContainer = document.getElementById('shout-container');
// ... (matha code ellam apdiye irukattum)

const whiteTimerEl = document.getElementById('white-timer');
const blackTimerEl = document.getElementById('black-timer');

const pieceSymbols = {
    'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛', 'k': '♚',
    'P': '♙', 'N': '♘', 'B': '♗', 'R': '♖', 'Q': '♕', 'K': '♔'
};

let selectedSquare = null;
let validMoves = [];
let timeWhite = 15 * 60; 
let timeBlack = 15 * 60;
let timerInterval;

function drawBoard() {
    boardEl.innerHTML = '';
    const board = game.board();

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const squareDiv = document.createElement('div');
            const isLight = (r + c) % 2 === 0;
            squareDiv.className = `square ${isLight ? 'light' : 'dark'}`;
            
            const file = String.fromCharCode(97 + c);
            const rank = 8 - r;
            const sqId = `${file}${rank}`;
            squareDiv.dataset.square = sqId;

            // Highlight if selected
            if (selectedSquare === sqId) squareDiv.classList.add('selected');

            // 1. Add Piece
            const piece = board[r][c];
            if (piece) {
                const char = piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
                const span = document.createElement('span');
                span.className = 'piece';
                span.innerText = pieceSymbols[char];
                // Color formatting for visibility
                span.style.color = piece.color === 'w' ? '#fff' : '#000';
                if(piece.color === 'w') span.style.textShadow = '0 2px 4px rgba(0,0,0,0.8)';
                squareDiv.appendChild(span);
            }

            // 2. Add Valid Move Indicators (Dots & Circles)
            const move = validMoves.find(m => m.to === sqId);
            if (move) {
                const hintDiv = document.createElement('div');
                // If it's a capture or en passant, show hollow circle. Else, show dot.
                if (move.flags.includes('c') || move.flags.includes('e')) {
                    hintDiv.className = 'hint-capture';
                } else {
                    hintDiv.className = 'hint-dot';
                }
                squareDiv.appendChild(hintDiv);
            }

            squareDiv.addEventListener('click', () => handleSquareClick(sqId));
            boardEl.appendChild(squareDiv);
        }
    }
}

function handleSquareClick(sqId) {
    if (game.game_over() || game.turn() === 'b') return;

    // Deselect if clicking the same square
    if (selectedSquare === sqId) {
        selectedSquare = null;
        validMoves = [];
        drawBoard();
        return;
    }

    const move = validMoves.find(m => m.to === sqId);

    // Make Move
    if (selectedSquare && move) {
        const moveResult = game.move(move.san);
        selectedSquare = null;
        validMoves = [];
        drawBoard();
        
        analyzeAndShout(moveResult, true); 
        checkGameOver();
        
        if (!game.game_over()) setTimeout(makeComputerMove, 600);
    } 
    // Select Piece
    else {
        const piece = game.get(sqId);
        if (piece && piece.color === 'w') {
            selectedSquare = sqId;
            validMoves = game.moves({ square: sqId, verbose: true });
        } else {
            selectedSquare = null;
            validMoves = [];
        }
        drawBoard();
    }
}

function makeComputerMove() {
    const moves = game.moves({ verbose: true });
    if (moves.length === 0) return;

    let chosenMove = moves[Math.floor(Math.random() * moves.length)];
    const captures = moves.filter(m => m.flags.includes('c'));
    if (captures.length > 0) {
        chosenMove = captures[Math.floor(Math.random() * captures.length)];
    }

    const moveResult = game.move(chosenMove.san);
    drawBoard();
    
    if (game.in_check()) {
        analyzeAndShout(moveResult, false); 
    }
    
    checkGameOver();
}

function analyzeAndShout(move, isPlayer) {
    let text = "";
    let styleClass = "";

    if (game.in_checkmate()) {
        text = "CHECKMATE! 👑"; styleClass = "shout-danger";
    } else if (game.in_check()) {
        text = "CHECK! ⚠️"; styleClass = "shout-danger";
    } else if (move.flags.includes('c') || move.flags.includes('e')) {
        text = "GREAT CAPTURE! ⚔️"; styleClass = "shout-great";
    } else if (isPlayer && Math.random() > 0.6) { 
        const praises = ["NICE MOVE!", "BRILLIANT!", "SOLID!"];
        text = praises[Math.floor(Math.random() * praises.length)];
        styleClass = "shout-good";
    }

    if (text !== "") {
        shoutContainer.innerHTML = ''; 
        const shoutElement = document.createElement('div');
        shoutElement.className = `shout-text ${styleClass}`;
        shoutElement.innerText = text;
        shoutContainer.appendChild(shoutElement);

        setTimeout(() => {
            if(shoutContainer.contains(shoutElement)) {
                shoutContainer.removeChild(shoutElement);
            }
        }, 1500);
    }
}

function updateTimers() {
    if (game.game_over()) { clearInterval(timerInterval); return; }

    if (game.turn() === 'w') {
        timeWhite--; whiteTimerEl.classList.add('active-timer'); blackTimerEl.classList.remove('active-timer');
    } else {
        timeBlack--; blackTimerEl.classList.add('active-timer'); whiteTimerEl.classList.remove('active-timer');
    }

    whiteTimerEl.innerText = formatTime(timeWhite);
    blackTimerEl.innerText = formatTime(timeBlack);

    if (timeWhite <= 0) showGameOver('Computer Wins!', 'Time out for White');
    if (timeBlack <= 0) showGameOver('You Win!', 'Time out for Black');
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function checkGameOver() {
    if (game.in_checkmate()) {
        const winner = game.turn() === 'w' ? 'Computer Wins!' : 'You Win!';
        setTimeout(() => showGameOver(winner, 'By Checkmate'), 1500); 
    } else if (game.in_draw() || game.in_stalemate()) {
        setTimeout(() => showGameOver('Draw!', 'Stalemate or 50-move rule'), 1500);
    }
}

function showGameOver(title, reason) {
    clearInterval(timerInterval);
    document.getElementById('winner-text').innerText = title;
    document.getElementById('reason-text').innerText = reason;
    document.getElementById('game-over-modal').classList.remove('hidden');
}

drawBoard();
timerInterval = setInterval(updateTimers, 1000);