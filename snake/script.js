const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('best-score');
const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startButton = document.getElementById('start-button');
const mobileButtons = document.querySelectorAll('[data-direction]');

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const initialSpeed = 135;
const speedStep = 4;
const minimumSpeed = 80;
const storageKey = 'snake-best-score';

const state = {
  snake: [],
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 },
  food: null,
  score: 0,
  bestScore: Number(localStorage.getItem(storageKey)) || 0,
  running: false,
  started: false,
  gameOver: false,
  paused: false,
  frameHandle: null,
  lastTickAt: 0,
  tickLength: initialSpeed,
};

bestScoreElement.textContent = String(state.bestScore);

function resetGame() {
  const center = Math.floor(tileCount / 2);

  state.snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center },
  ];
  state.direction = { x: 1, y: 0 };
  state.nextDirection = { x: 1, y: 0 };
  state.food = spawnFood();
  state.score = 0;
  state.running = false;
  state.started = false;
  state.gameOver = false;
  state.paused = false;
  state.lastTickAt = 0;
  state.tickLength = initialSpeed;

  updateScore();
  showOverlay('Ready?', 'Press Start', 'Use Arrow keys or W, A, S, D to steer. Press P to pause once the game is running.');
  draw();
}

function spawnFood() {
  const occupied = new Set(state.snake.map((segment) => `${segment.x},${segment.y}`));
  const emptyCells = [];

  for (let x = 0; x < tileCount; x += 1) {
    for (let y = 0; y < tileCount; y += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        emptyCells.push({ x, y });
      }
    }
  }

  if (emptyCells.length === 0) {
    return null;
  }

  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function updateScore() {
  scoreElement.textContent = String(state.score);
  bestScoreElement.textContent = String(state.bestScore);
}

function showOverlay(kicker, title, text) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.remove('hidden');
  startButton.textContent = state.gameOver ? 'Restart game' : 'Start game';
}

function hideOverlay() {
  overlay.classList.add('hidden');
}

function startGame() {
  if (!state.gameOver && state.started && !state.paused) {
    return;
  }

  if (state.gameOver || !state.started) {
    resetSnakeRun();
  }

  state.running = true;
  state.started = true;
  state.paused = false;
  state.gameOver = false;
  state.lastTickAt = 0;
  hideOverlay();
}

function resetSnakeRun() {
  const center = Math.floor(tileCount / 2);
  state.snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center },
  ];
  state.direction = { x: 1, y: 0 };
  state.nextDirection = { x: 1, y: 0 };
  state.food = spawnFood();
  state.score = 0;
  state.tickLength = initialSpeed;
  updateScore();
}

function pauseGame() {
  if (!state.started || state.gameOver) {
    return;
  }

  state.paused = !state.paused;
  state.running = !state.paused;

  if (state.paused) {
    showOverlay('Paused', 'Game paused', 'Press P to resume, or press Start to continue playing.');
  } else {
    hideOverlay();
  }
}

function setDirection(next) {
  if (state.gameOver) {
    return;
  }

  const isReversing = state.direction.x + next.x === 0 && state.direction.y + next.y === 0;
  if (isReversing) {
    return;
  }

  state.nextDirection = next;

  if (!state.started) {
    startGame();
  }
}

function endGame(message = 'You hit something important. Press restart and try again.') {
  state.running = false;
  state.gameOver = true;
  state.paused = false;

  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    localStorage.setItem(storageKey, String(state.bestScore));
  }

  updateScore();
  showOverlay('Game over', 'Out of room', `${message} Final score: ${state.score}.`);
}

function step() {
  state.direction = { ...state.nextDirection };
  const nextHead = {
    x: state.snake[0].x + state.direction.x,
    y: state.snake[0].y + state.direction.y,
  };

  const hitsWall = nextHead.x < 0 || nextHead.x >= tileCount || nextHead.y < 0 || nextHead.y >= tileCount;
  if (hitsWall) {
    endGame('You hit the wall.');
    return;
  }

  const grows = state.food && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const nextSnake = [nextHead, ...state.snake];

  if (!grows) {
    nextSnake.pop();
  }

  const hitsSelf = nextSnake.slice(1).some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);
  if (hitsSelf) {
    endGame('You ran into your own tail.');
    return;
  }

  state.snake = nextSnake;

  if (grows) {
    state.score += 1;
    state.tickLength = Math.max(minimumSpeed, initialSpeed - state.score * speedStep);
    state.food = spawnFood();

    if (!state.food) {
      endGame('You filled the entire board. That counts as a win.');
      return;
    }

    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      localStorage.setItem(storageKey, String(state.bestScore));
    }

    updateScore();
  }
}

function drawBoard() {
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, '#08111f');
  gradient.addColorStop(1, '#02060f');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = 'rgba(159, 176, 201, 0.08)';
  context.lineWidth = 1;

  for (let index = 0; index <= tileCount; index += 1) {
    const offset = index * gridSize + 0.5;
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, offset);
    context.lineTo(canvas.width, offset);
    context.stroke();
  }
}

function drawFood() {
  if (!state.food) {
    return;
  }

  const x = state.food.x * gridSize;
  const y = state.food.y * gridSize;
  const padding = 4;
  const size = gridSize - padding * 2;

  context.fillStyle = '#f97316';
  context.beginPath();
  context.roundRect(x + padding, y + padding, size, size, 6);
  context.fill();

  context.fillStyle = 'rgba(255, 255, 255, 0.18)';
  context.beginPath();
  context.arc(x + gridSize * 0.42, y + gridSize * 0.42, 3, 0, Math.PI * 2);
  context.fill();
}

function drawSnake() {
  state.snake.forEach((segment, index) => {
    const x = segment.x * gridSize;
    const y = segment.y * gridSize;
    const padding = index === 0 ? 2 : 3;
    const size = gridSize - padding * 2;

    context.fillStyle = index === 0 ? '#4ade80' : '#22c55e';
    context.beginPath();
    context.roundRect(x + padding, y + padding, size, size, 6);
    context.fill();

    if (index === 0) {
      context.fillStyle = '#052e16';
      const eyeRadius = 1.8;
      const eyeOffsets = getEyeOffsets();
      context.beginPath();
      context.arc(x + eyeOffsets.left.x, y + eyeOffsets.left.y, eyeRadius, 0, Math.PI * 2);
      context.arc(x + eyeOffsets.right.x, y + eyeOffsets.right.y, eyeRadius, 0, Math.PI * 2);
      context.fill();
    }
  });
}

function getEyeOffsets() {
  if (state.direction.x === 1) {
    return {
      left: { x: 13.5, y: 7 },
      right: { x: 13.5, y: 13 },
    };
  }

  if (state.direction.x === -1) {
    return {
      left: { x: 6.5, y: 7 },
      right: { x: 6.5, y: 13 },
    };
  }

  if (state.direction.y === -1) {
    return {
      left: { x: 7, y: 6.5 },
      right: { x: 13, y: 6.5 },
    };
  }

  return {
    left: { x: 7, y: 13.5 },
    right: { x: 13, y: 13.5 },
  };
}

function draw() {
  drawBoard();
  drawFood();
  drawSnake();
}

function loop(timestamp) {
  if (state.running) {
    if (!state.lastTickAt) {
      state.lastTickAt = timestamp;
    }

    if (timestamp - state.lastTickAt >= state.tickLength) {
      state.lastTickAt = timestamp;
      step();
    }
  }

  draw();
  state.frameHandle = requestAnimationFrame(loop);
}

function handleKeydown(event) {
  const key = event.key.toLowerCase();
  const directions = {
    arrowup: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
  };

  if (key in directions) {
    event.preventDefault();
    setDirection(directions[key]);
    return;
  }

  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    startGame();
    return;
  }

  if (key === 'p') {
    event.preventDefault();
    pauseGame();
  }
}

startButton.addEventListener('click', startGame);
document.addEventListener('keydown', handleKeydown);

mobileButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const direction = button.dataset.direction;

    if (direction === 'up') setDirection({ x: 0, y: -1 });
    if (direction === 'down') setDirection({ x: 0, y: 1 });
    if (direction === 'left') setDirection({ x: -1, y: 0 });
    if (direction === 'right') setDirection({ x: 1, y: 0 });
  });
});

resetGame();
state.frameHandle = requestAnimationFrame(loop);
