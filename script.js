// --- ELEMENTOS ---
const statusDisplay = document.getElementById('status-display');
const restartBtn = document.getElementById('restart-btn');
const versionBadge = document.getElementById('version-badge');
const scoreXDisplay = document.getElementById('score-x');
const scoreODisplay = document.getElementById('score-o');
const gameGridV1 = document.getElementById('game-grid-v1');
const gameGridV2 = document.getElementById('game-grid-v2');

// Configurações do Modal
const settingsBtn = document.getElementById('settings-btn');
const modal = document.getElementById('settings-modal');
const closeModal = document.getElementById('close-modal');

// --- VARIÁVEIS DE ESTADO ---
let currentGameMode = 'v1'; // 'v1' ou 'v2'
let currentPlayer = "X"; 
let gameActive = true;
let scoreX = 0;
let scoreO = 0;

// Estado V1
let gameStateV1 = ["", "", "", "", "", "", "", "", ""];

// Estado V2
// 9 tabuleiros pequenos, cada um com 9 células
let gameStateV2 = Array(9).fill(null).map(() => Array(9).fill(""));
// Estado dos 9 tabuleiros principais (quem ganhou qual quadrado grande)
let bigBoardState = ["", "", "", "", "", "", "", "", ""];
// Onde o jogador DEVE jogar (index 0-8). Se null, pode jogar em qualquer lugar.
let nextAllowedBoard = null;

// Combinações de Vitória (padrão para 3x3)
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
    [0, 4, 8], [2, 4, 6]
];

// --- INICIALIZAÇÃO ---
// Gera o grid do V2 dinamicamente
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

// Eventos V1
document.querySelectorAll('#game-grid-v1 .cell').forEach(cell => {
    cell.addEventListener('click', handleV1Click);
});

// --- LÓGICA DO MENU ---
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

// --- LÓGICA DO JOGO V1 (Simples) ---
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
        endGame(true); // Empate
        return;
    }
    changePlayer();
}

// --- LÓGICA DO JOGO V2 (Ultimate) ---
function handleV2Click(e) {
    // Verifica se está no modo V2 e se o jogo está ativo
    if (currentGameMode !== 'v2' || !gameActive) return;
    
    const boardIndex = parseInt(e.target.getAttribute('data-board'));
    const cellIndex = parseInt(e.target.getAttribute('data-cell'));

    // 1. Validação: O jogador está jogando no tabuleiro permitido?
    // Se nextAllowedBoard não for null, ele SÓ pode jogar naquele tabuleiro.
    if (nextAllowedBoard !== null && nextAllowedBoard !== boardIndex) {
        return; 
    }

    // 2. Validação: A célula está vazia e o tabuleiro grande ainda está ativo?
    if (gameStateV2[boardIndex][cellIndex] !== "" || bigBoardState[boardIndex] !== "") {
        return;
    }

    // --- JOGADA ACEITA ---
    
    // Marca no estado
    gameStateV2[boardIndex][cellIndex] = currentPlayer;
    
    // Atualiza Visual (Marca X ou O na célula)
    e.target.innerText = currentPlayer;
    e.target.classList.add(currentPlayer.toLowerCase());

    // Flag para saber se acabou de ganhar este tabuleiro
    let boardWonJustNow = false;

    // 3. Verifica se ganhou ESSE tabuleiro pequeno
    if (checkWin(gameStateV2[boardIndex])) {
        // Atualiza o estado do tabuleiro grande
        bigBoardState[boardIndex] = currentPlayer;
        
        // Adiciona a marcação visual de vitória no tabuleiro (X ou O gigante)
        const boardDiv = document.querySelector(`.small-board[data-board="${boardIndex}"]`);
        boardDiv.classList.add(`won-${currentPlayer.toLowerCase()}`);
        
        // Marca que houve uma conquista nesta jogada
        boardWonJustNow = true; 
    }

    // 4. Verifica se ganhou o JOGO GRANDE (Fim de jogo)
    if (checkWin(bigBoardState)) {
        endGame(false);
        return;
    }

    // 5. Define o próximo tabuleiro permitido (LÓGICA CORRIGIDA)
    
    if (boardWonJustNow) {
        // REGRA PERSONALIZADA: 
        // Se a jogada conquistou um tabuleiro, o adversário ganha "Free Move" (joga onde quiser).
        nextAllowedBoard = null; 
    } else {
        // Regra Padrão: O adversário deve jogar no tabuleiro correspondente à célula clicada
        nextAllowedBoard = cellIndex;

        // Exceção Padrão: Se o tabuleiro de destino JÁ estava ganho ou está cheio
        if (bigBoardState[nextAllowedBoard] !== "" || isBoardFull(gameStateV2[nextAllowedBoard])) {
            nextAllowedBoard = null; // Libera para jogar em qualquer lugar
        }
    }

    // Atualiza os destaques visuais (bordas verdes) e troca o turno
    updateActiveBoardsVisual();
    changePlayer();
}

// Atualiza o visual para mostrar onde pode jogar
function updateActiveBoardsVisual() {
    const allBoards = document.querySelectorAll('.small-board');
    allBoards.forEach(b => b.classList.remove('active-target'));

    if (!gameActive) return;

    if (nextAllowedBoard === null) {
        // Pode jogar em todos que não foram ganhos
        allBoards.forEach((b, index) => {
            if (bigBoardState[index] === "") b.classList.add('active-target');
        });
    } else {
        // Só pode jogar no específico
        const target = document.querySelector(`.small-board[data-board="${nextAllowedBoard}"]`);
        if (target) target.classList.add('active-target');
    }
}

// --- FUNÇÕES UTILITÁRIAS COMUNS ---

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
    // Remove destaques de onde jogar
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
        initV2Grid(); // Recria o grid limpo
    }
}