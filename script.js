const startBtn = document.getElementById("startBtn");
const timerEl = document.getElementById("timer");
const historyBody = document.getElementById("historyBody");
const statusText = document.getElementById("statusText");

let cells = Array.from(document.querySelectorAll(".cell"));
const initialState = cells.map(cell => cell.dataset.value);
let isPlaying = false;
let time = 0;
let timerInterval = null;
let moveCount = 0;
let history = [];
let gameEnded = false;


function startTimer() {
    stopTimer();
    time = 0;
    timerEl.innerText = "00:00";

    timerInterval = setInterval(() => {
        time++;
        const min = String(Math.floor(time / 60)).padStart(2, "0");
        const sec = String(time % 60).padStart(2, "0");
        timerEl.innerText = `${min}:${sec}`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}


startBtn.addEventListener("click", () => {
    const text = startBtn.innerText;

    if (text === "Bắt đầu") {
        startGame();
    } 
    else if (text === "Kết thúc") {
        resetGame();
    }
});



function startGame() {
    shuffleBoard(100);
    startTimer();
    moveCount = 0;
    isPlaying = true;
    gameEnded = false;

    startBtn.innerText = "Kết thúc";
    startBtn.classList.add("btn-end");

    statusText.innerText = "";
    statusText.className = "";
}

function resetGame() {
   
    stopTimer();
    time = 0;
    timerEl.innerText = "00:00";

    isPlaying = false;
    gameEnded = false;
    moveCount = 0;

    startBtn.innerText = "Bắt đầu";
    startBtn.classList.remove("btn-end");

    statusText.innerText = "GAME RESET!";
    statusText.className = "reset-text";

    cells.forEach((cell, index) => {
        cell.dataset.value = initialState[index];
        cell.innerText = initialState[index] === "0" ? "" : initialState[index];
    });
}



function shuffleBoard(times) {
    for (let i = 0; i < times; i++) {
        const moves = getValidMoves();
        const randomMove = moves[Math.floor(Math.random() * moves.length)];
        move(randomMove, false);
    }
}


document.addEventListener("keydown", (e) => {
    if (!isPlaying) return;

    const map = {
        ArrowUp: "up", ArrowDown: "down",
        ArrowLeft: "left", ArrowRight: "right",
        w: "up", s: "down", a: "left", d: "right"
    };

    if (map[e.key]) move(map[e.key], true);
});

function move(direction, countStep) {
    const emptyIndex = cells.findIndex(c => c.dataset.value === "0");
    const row = Math.floor(emptyIndex / 4);
    const col = emptyIndex % 4;

    let target = null;
    if (direction === "up" && row > 0) target = emptyIndex - 4;
    if (direction === "down" && row < 2) target = emptyIndex + 4;
    if (direction === "left" && col > 0) target = emptyIndex - 1;
    if (direction === "right" && col < 3) target = emptyIndex + 1;

    if (target === null) return;

    swap(emptyIndex, target);
    if (countStep) {
        moveCount++;
        checkWin();
    }
}

function swap(i, j) {
    const temp = cells[i].dataset.value;
    cells[i].dataset.value = cells[j].dataset.value;
    cells[j].dataset.value = temp;

    cells[i].innerText = cells[i].dataset.value == 0 ? "" : cells[i].dataset.value;
    cells[j].innerText = cells[j].dataset.value == 0 ? "" : cells[j].dataset.value;
}


function getValidMoves() {
    const emptyIndex = cells.findIndex(c => c.dataset.value === "0");
    const row = Math.floor(emptyIndex / 4);
    const col = emptyIndex % 4;

    const moves = [];
    if (row > 0) moves.push("up");
    if (row < 2) moves.push("down");
    if (col > 0) moves.push("left");
    if (col < 3) moves.push("right");
    return moves;
}


function checkWin() {
    const win = cells.every((cell, i) =>
        i === 11 ? cell.dataset.value === "0" : Number(cell.dataset.value) === i + 1
    );

    if (win) {
        stopTimer();
        isPlaying = false;
        gameEnded = true;

        saveHistory();

        statusText.innerText = "YOU WIN!";
        statusText.className = "win-text";

        startBtn.innerText = "Kết thúc";
        startBtn.classList.add("btn-end");
    }
}


function saveHistory() {
    history.push({ step: moveCount, time: timerEl.innerText });
    historyBody.innerHTML = history.map((h, i) => `
        <tr><td>${i + 1}</td><td>${h.step}</td><td>${h.time}</td></tr>
    `).join("");
}
