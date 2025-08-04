document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const flagsElement = document.getElementById('flags');
    const timerElement = document.getElementById('timer');
    const smileyButton = document.getElementById('smiley');
    const difficultyButtons = document.querySelectorAll('.difficulty button');
const customModal = document.getElementById('custom-modal');
const customWidthInput = document.getElementById('custom-width');
const customHeightInput = document.getElementById('custom-height');
const customMinesInput = document.getElementById('custom-mines');
const customSubmit = document.getElementById('custom-submit');
const customCancel = document.getElementById('custom-cancel');

    let board = [];
    let width = 9;
    let height = 9;
    let mines = 10;
    let revealed = 0;
    let flags = 0;
    let time = 0;
    let timerInterval;
    let gameOver = false;
    let firstClick = true;

    const difficulties = {
        beginner: { width: 9, height: 9, mines: 10 },
        intermediate: { width: 16, height: 16, mines: 40 },
        expert: { width: 30, height: 16, mines: 99 },
        custom: { width: 9, height: 9, mines: 10 } // 可以添加自定义逻辑
    };

    function initGame(difficulty) {
        const settings = difficulties[difficulty];
        width = settings.width;
        height = settings.height;
        mines = settings.mines;
        revealed = 0;
        flags = 0;
        time = 0;
        gameOver = false;
        firstClick = true;
        clearInterval(timerInterval);
        timerElement.textContent = '000';
        flagsElement.textContent = padNumber(mines);
        smileyButton.textContent = '☺';
        generateBoard();
    }

    function padNumber(num) {
        return num.toString().padStart(3, '0');
    }

    function generateBoard() {
        gameBoard.innerHTML = '';
        gameBoard.style.gridTemplateColumns = `repeat(${width}, 1fr)`;
        board = [];
        for (let y = 0; y < height; y++) {
            const row = [];
            for (let x = 0; x < width; x++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.x = x;
                cell.dataset.y = y;
                cell.addEventListener('click', handleClick);
                cell.addEventListener('contextmenu', handleRightClick);
                gameBoard.appendChild(cell);
                row.push({ mine: false, revealed: false, flagged: false, adjacent: 0, element: cell });
            }
            board.push(row);
        }
    }

    function placeMines(startX, startY) {
        let placed = 0;
        while (placed < mines) {
            const x = Math.floor(Math.random() * width);
            const y = Math.floor(Math.random() * height);
            if (!board[y][x].mine && !(x === startX && y === startY)) {
                board[y][x].mine = true;
                placed++;
                updateAdjacent(x, y);
            }
        }
    }

    function updateAdjacent(x, y) {
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                const ny = y + dy;
                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    board[ny][nx].adjacent++;
                }
            }
        }
    }

    function handleClick(e) {
        const cell = e.target;
        const x = parseInt(cell.dataset.x);
        const y = parseInt(cell.dataset.y);
        if (gameOver || board[y][x].flagged) return;
        if (firstClick) {
            firstClick = false;
            placeMines(x, y);
            startTimer();
        }
        revealCell(x, y);
    }

    function handleRightClick(e) {
        e.preventDefault();
        if (gameOver) return;
        const cell = e.target;
        const x = parseInt(cell.dataset.x);
        const y = parseInt(cell.dataset.y);
        if (board[y][x].revealed) return;
        board[y][x].flagged = !board[y][x].flagged;
        cell.textContent = board[y][x].flagged ? '🚩' : '';
        flags += board[y][x].flagged ? 1 : -1;
        flagsElement.textContent = padNumber(mines - flags);
        checkWin();
    }

    function revealCell(x, y) {
        const cell = board[y][x];
        if (cell.revealed) return;
        cell.revealed = true;
        revealed++;
        cell.element.classList.add('revealed');
        if (cell.mine) {
            cell.element.textContent = '💣';
            endGame(false);
            return;
        }
        if (cell.adjacent > 0) {
            cell.element.textContent = cell.adjacent;
            cell.element.classList.add(`num-${cell.adjacent}`);
        } else {
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        revealCell(nx, ny);
                    }
                }
            }
        }
        checkWin();
    }

    function checkWin() {
        if (revealed === width * height - mines) {
            endGame(true);
        }
    }

    function endGame(win) {
        gameOver = true;
        clearInterval(timerInterval);
        smileyButton.textContent = win ? '😎' : '☹';
        board.forEach(row => {
            row.forEach(cell => {
                if (cell.mine) {
                    cell.element.textContent = '💣';
                }
                cell.element.removeEventListener('click', handleClick);
                cell.element.removeEventListener('contextmenu', handleRightClick);
            });
        });
    }

    function startTimer() {
        timerInterval = setInterval(() => {
            time++;
            timerElement.textContent = padNumber(time);
        }, 1000);
    }

    smileyButton.addEventListener('click', () => initGame('beginner'));

    difficultyButtons.forEach(button => {
    button.addEventListener('click', () => {
        const difficulty = button.dataset.difficulty;
        if (difficulty === 'custom') {
            customModal.style.display = 'block';
        } else {
            initGame(difficulty);
        }
    });
});

    customSubmit.addEventListener('click', () => {
    const customWidth = parseInt(customWidthInput.value);
    const customHeight = parseInt(customHeightInput.value);
    const customMines = parseInt(customMinesInput.value);
    if (isNaN(customWidth) || isNaN(customHeight) || isNaN(customMines) || customWidth < 1 || customHeight < 1 || customMines < 0 || customMines >= customWidth * customHeight) {
        alert('无效输入，使用默认值。');
        customModal.style.display = 'none';
        initGame('beginner');
        return;
    }
    width = customWidth;
    height = customHeight;
    mines = customMines;
    revealed = 0;
    flags = 0;
    time = 0;
    gameOver = false;
    firstClick = true;
    clearInterval(timerInterval);
    timerElement.textContent = '000';
    flagsElement.textContent = padNumber(mines);
    smileyButton.textContent = '☺';
    generateBoard();
    customModal.style.display = 'none';
});

customCancel.addEventListener('click', () => {
    customModal.style.display = 'none';
    initGame('beginner');
});

initGame('beginner');
});