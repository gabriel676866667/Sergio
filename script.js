const board = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const pairsEl = document.getElementById('pairs');
const totalPairsEl = document.getElementById('total-pairs');
const gameModeSelect = document.getElementById('game-mode');
const difficultySelect = document.getElementById('difficulty');
const backStyleSelect = document.getElementById('card-back-style');
const uploadCardsInput = document.getElementById('upload-cards');
const uploadBackInput = document.getElementById('upload-back');
const restartBtn = document.getElementById('restart-btn');
const winModal = document.getElementById('win-modal');
const winTitle = document.getElementById('win-title');
const winSummary = document.getElementById('win-summary');
const playAgainBtn = document.getElementById('play-again-btn');

const turnBanner = document.getElementById('turn-banner');
const currentTurnLabel = document.getElementById('current-turn-label');
const p1Stat = document.getElementById('p1-stat');
const p2Stat = document.getElementById('p2-stat');
const p1ScoreEl = document.getElementById('p1-score');
const p2ScoreEl = document.getElementById('p2-score');

const defaultSymbols = ['🚀', '🎮', '👾', '⚡', '🔥', '💎', '🎧', '🛸', '🕹️', '🐉'];

let customCardImages = [];
let customBackImage = null;
let flippedCards = [];
let matchedPairs = 0;
let totalPairs = 8;
let moves = 0;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;
let lockBoard = false;

// Estado multijugador
let isMultiplayer = false;
let currentPlayer = 1;
let scores = { 1: 0, 2: 0 };

function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function startTimer() {
    if (gameStarted) return;
    gameStarted = true;
    timerInterval = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    gameStarted = false;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function updateMultiplayerUI() {
    isMultiplayer = gameModeSelect.value === 'multiplayer';
    turnBanner.classList.toggle('hidden', !isMultiplayer);
    p2Stat.classList.toggle('hidden', !isMultiplayer);
    p1Stat.firstChild.textContent = isMultiplayer ? 'J1: ' : 'Aciertos: ';

    p1ScoreEl.textContent = scores[1];
    p2ScoreEl.textContent = scores[2];
    currentTurnLabel.textContent = `Jugador ${currentPlayer}`;
    turnBanner.classList.toggle('p2-turn', currentPlayer === 2);
}

function switchTurn() {
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    currentTurnLabel.textContent = `Jugador ${currentPlayer}`;
    turnBanner.classList.toggle('p2-turn', currentPlayer === 2);
}

function buildDeck() {
    totalPairs = parseInt(difficultySelect.value, 10);
    totalPairsEl.textContent = totalPairs;

    let items = [];
    for (let i = 0; i < totalPairs; i++) {
        if (customCardImages[i]) {
            items.push({ id: i, type: 'image', value: customCardImages[i] });
        } else {
            items.push({ id: i, type: 'emoji', value: defaultSymbols[i % defaultSymbols.length] });
        }
    }
    return shuffle([...items, ...items]);
}

function applyBackStyle(backInner) {
    const style = backStyleSelect.value;
    backInner.className = 'card-inner';
    backInner.innerHTML = '';

    if (style === 'custom-back' && customBackImage) {
        backInner.classList.add('custom-back');
        const img = document.createElement('img');
        img.src = customBackImage;
        backInner.appendChild(img);
    } else {
        backInner.classList.add(style === 'custom-back' ? 'neon-grid' : style);
    }
}

function renderBoard() {
    stopTimer();
    seconds = 0;
    moves = 0;
    matchedPairs = 0;
    flippedCards = [];
    lockBoard = false;
    currentPlayer = 1;
    scores = { 1: 0, 2: 0 };

    timerEl.textContent = '00:00';
    movesEl.textContent = '0';
    pairsEl.textContent = '0';
    winModal.classList.add('hidden');
    board.innerHTML = '';

    updateMultiplayerUI();

    const deck = buildDeck();
    board.style.gridTemplateColumns = totalPairs === 10 ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)';

    deck.forEach((item) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.id = item.id;

        const backFace = document.createElement('div');
        backFace.classList.add('card-face', 'card-back');
        const backInner = document.createElement('div');
        applyBackStyle(backInner);
        backFace.appendChild(backInner);

        const frontFace = document.createElement('div');
        frontFace.classList.add('card-face', 'card-front');
        const frontInner = document.createElement('div');
        frontInner.classList.add('card-inner');

        if (item.type === 'image') {
            const img = document.createElement('img');
            img.src = item.value;
            frontInner.appendChild(img);
        } else {
            frontInner.textContent = item.value;
        }
        frontFace.appendChild(frontInner);

        card.appendChild(backFace);
        card.appendChild(frontFace);
        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
    });
}

function flipCard(card) {
    if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;

    startTimer();
    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesEl.textContent = moves;
        checkMatch();
    }
}

function showVictoryModal() {
    stopTimer();
    const formattedTime = formatTime(seconds);

    if (isMultiplayer) {
        if (scores[1] > scores[2]) {
            winTitle.textContent = '¡GANÓ JUGADOR 1!';
        } else if (scores[2] > scores[1]) {
            winTitle.textContent = '¡GANÓ JUGADOR 2!';
        } else {
            winTitle.textContent = '¡EMPATE!';
        }
        winSummary.innerHTML = `Marcador final: <strong>J1 ${scores[1]}</strong> - <strong>J2 ${scores[2]}</strong><br>Movimientos: <strong>${moves}</strong> | Tiempo: <strong>${formattedTime}</strong>.`;
    } else {
        winTitle.textContent = '¡VICTORIA!';
        winSummary.innerHTML = `Completaste el tablero en <strong>${moves}</strong> movimientos y <strong>${formattedTime}</strong>.`;
    }

    setTimeout(() => winModal.classList.remove('hidden'), 500);
}

function checkMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.id === card2.dataset.id;

    if (isMatch) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        pairsEl.textContent = matchedPairs;

        if (isMultiplayer) {
            scores[currentPlayer]++;
            p1ScoreEl.textContent = scores[1];
            p2ScoreEl.textContent = scores[2];
        }

        flippedCards = [];
        lockBoard = false;

        if (matchedPairs === totalPairs) {
            showVictoryModal();
        }
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            if (isMultiplayer) {
                switchTurn();
            }
            lockBoard = false;
        }, 850);
    }
}

uploadCardsInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    customCardImages = [];
    let loaded = 0;
    files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            customCardImages.push(ev.target.result);
            loaded++;
            if (loaded === files.length) {
                renderBoard();
            }
        };
        reader.readAsDataURL(file);
    });
});

uploadBackInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        customBackImage = ev.target.result;
        backStyleSelect.value = 'custom-back';
        document.querySelectorAll('.card-back .card-inner').forEach(applyBackStyle);
    };
    reader.readAsDataURL(file);
});

backStyleSelect.addEventListener('change', () => {
    document.querySelectorAll('.card-back .card-inner').forEach(applyBackStyle);
});

gameModeSelect.addEventListener('change', renderBoard);
difficultySelect.addEventListener('change', renderBoard);
restartBtn.addEventListener('click', renderBoard);
playAgainBtn.addEventListener('click', renderBoard);

renderBoard();
