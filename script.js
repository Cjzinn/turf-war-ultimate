const statusDisplay = document.getElementById('status-display');
const restartBtn = document.getElementById('restart-btn');
const versionBadge = document.getElementById('version-badge');
const scoreXDisplay = document.getElementById('score-x');
const scoreODisplay = document.getElementById('score-o');
const gameGridV1 = document.getElementById('game-grid-v1');
const gameGridV2 = document.getElementById('game-grid-v2');
const settingsBtn = document.getElementById('settings-btn');
const modal = document.getElementById('settings-modal');
const closeModal = document.getElementById('close-modal');

let currentGameMode = 'v1';
let currentPlayer = "X"; 
let gameActive = true;
let scoreX = 0;
let scoreO = 0;

let gameStateV1 = ["", "", "", "", "", "", "", "", ""];

let gameStateV2 = Array(9).fill(null).map(() => Array(9).fill(""));
let bigBoardState = ["", "", "", "", "", "", "", "", ""];
let nextAllowedBoard = null;

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
    [0, 4, 8], [2, 4, 6]
];

function initV2Grid() {
    gameGridV2.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const smallBoard = document.createElement('div');
        smallBoard.classList.add('small-board');
        smallBoard.setAttribute('data-board', i);
        
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('div');
            cell.classList.add('small-cell');
            cell.setAttribute('data-board', i);
            cell.setAttribute('data-cell', j);
            cell.addEventListener('click', handleV2Click);
            smallBoard.appendChild(cell);
        }
        gameGridV2.appendChild(smallBoard);
    }
}
initV2Grid();

document.querySelectorAll('#game-grid-v1 .cell').forEach(cell => {
    cell.addEventListener('click', handleV1Click);
});

settingsBtn.onclick = () => modal.style.display = "flex";
closeModal.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if (e.target == modal) modal.style.display = "none"; }

function switchMode(mode) {
    currentGameMode = mode;
    modal.style.display = "none";
    restartGame();
    
    if (mode === 'v1') {
        gameGridV1.classList.remove('hidden');
        gameGridV2.classList.add('hidden');
        versionBadge.innerText = 'V1';
    } else {
        gameGridV1.classList.add('hidden');
        gameGridV2.classList.remove('hidden');
        versionBadge.innerText = 'V2';
    }
}

function handleV1Click(e) {
    if (currentGameMode !== 'v1') return;
    const cell = e.target;
    const index = parseInt(cell.getAttribute('data-index'));

    if (gameStateV1[index] !== "" || !gameActive) return;

    gameStateV1[index] = currentPlayer;
    cell.innerText = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    
    checkResultV1();
}

function checkResultV1() {
    let roundWon = checkWin(gameStateV1);

    if (roundWon) {
        endGame(false);
        return;
    }
    if (!gameStateV1.includes("")) {
        endGame(true);
        return;
    }
    changePlayer();
}

function handleV2Click(e) {
    if (currentGameMode !== 'v2' || !gameActive) return;
    
    const boardIndex = parseInt(e.target.getAttribute('data-board'));
    const cellIndex = parseInt(e.target.getAttribute('data-cell'));

    if (nextAllowedBoard !== null && nextAllowedBoard !== boardIndex) {
        return; 
    }

    if (gameStateV2[boardIndex][cellIndex] !== "" || bigBoardState[boardIndex] !== "") {
        return;
    }

    gameStateV2[boardIndex][cellIndex] = currentPlayer;
    
    e.target.innerText = currentPlayer;
    e.target.classList.add(currentPlayer.toLowerCase());

    let boardWonJustNow = false;

    if (checkWin(gameStateV2[boardIndex])) {
        bigBoardState[boardIndex] = currentPlayer;
        
        const boardDiv = document.querySelector(`.small-board[data-board="${boardIndex}"]`);
        boardDiv.classList.add(`won-${currentPlayer.toLowerCase()}`);
        
        boardWonJustNow = true; 
    }

    if (checkWin(bigBoardState)) {
        endGame(false);
        return;
    }
    
    if (boardWonJustNow) {
        nextAllowedBoard = null; 
    } else {
        nextAllowedBoard = cellIndex;

        if (bigBoardState[nextAllowedBoard] !== "" || isBoardFull(gameStateV2[nextAllowedBoard])) {
            nextAllowedBoard = null;
        }
    }

    updateActiveBoardsVisual();
    changePlayer();
}

function updateActiveBoardsVisual() {
    const allBoards = document.querySelectorAll('.small-board');
    allBoards.forEach(b => b.classList.remove('active-target'));

    if (!gameActive) return;

    if (nextAllowedBoard === null) {
        allBoards.forEach((b, index) => {
            if (bigBoardState[index] === "") b.classList.add('active-target');
        });
    } else {
        const target = document.querySelector(`.small-board[data-board="${nextAllowedBoard}"]`);
        if (target) target.classList.add('active-target');
    }
}

function checkWin(board) {
    for (let i = 0; i <= 7; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] === '' || board[b] === '' || board[c] === '') continue;
        if (board[a] === board[b] && board[b] === board[c]) return true;
    }
    return false;
}

function isBoardFull(board) {
    return !board.includes("");
}

function changePlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatusDisplay();
}

function updateStatusDisplay() {
    const playerSpan = currentPlayer === 'X' 
        ? '<span class="green-text">GROVE (X)</span>' 
        : '<span class="purple-text">BALLAS (O)</span>';
    statusDisplay.innerHTML = `Vez da ${playerSpan}`;
}

function endGame(draw) {
    gameActive = false;
    if (draw) {
        statusDisplay.innerHTML = "Ninguém mandou no bairro! (Empate)";
    } else {
        const winner = currentPlayer === 'X' ? '<span class="green-text">GROVE</span>' : '<span class="purple-text">BALLAS</span>';
        statusDisplay.innerHTML = `Território DOMINADO pela ${winner}!`;
        if (currentPlayer === 'X') {
            scoreX++;
            scoreXDisplay.innerText = scoreX;
        } else {
            scoreO++;
            scoreODisplay.innerText = scoreO;
        }
    }
    document.querySelectorAll('.small-board').forEach(b => b.classList.remove('active-target'));
}

restartBtn.addEventListener('click', restartGame);

function restartGame() {
    gameActive = true;
    currentPlayer = "X";
    updateStatusDisplay();
    nextAllowedBoard = null;

    if (currentGameMode === 'v1') {
        gameStateV1 = ["", "", "", "", "", "", "", "", ""];
        document.querySelectorAll('#game-grid-v1 .cell').forEach(cell => {
            cell.innerText = "";
            cell.classList.remove('x', 'o');
        });
    } else {
        gameStateV2 = Array(9).fill(null).map(() => Array(9).fill(""));
        bigBoardState = ["", "", "", "", "", "", "", "", ""];
        initV2Grid();
    }
}