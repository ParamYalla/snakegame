const board = document.getElementById("gameBoard");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const startBtn = document.getElementById("startBtn");

const gridSize = 20;
let snake, food, direction, newDirection, score, level, speed, interval;

function initGame() {
  snake = [{ x: 10, y: 10 }];
  food = randomFood();
  direction = "right";
  newDirection = "right";
  score = 0;
  level = 1;
  speed = 200;
  updateDisplay();
  drawBoard();
}

function updateDisplay() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
}

function drawBoard() {
  board.innerHTML = "";

  // Draw snake
  snake.forEach((segment, i) => {
    const el = document.createElement("div");
    el.style.gridColumn = segment.x;
    el.style.gridRow = segment.y;
    el.classList.add("snake");
    if (i === 0) {
      el.classList.add("head");

      // Add animated tongue
      const tongue = document.createElement("div");
      tongue.classList.add("tongue");
      el.appendChild(tongue);

      // Adjust tongue and eyes based on direction
      switch (direction) {
        case "up":
          tongue.style.top = "-10px";
          tongue.style.left = "50%";
          tongue.style.transform = "translateX(-50%)";
          break;
        case "down":
          tongue.style.bottom = "-10px";
          tongue.style.left = "50%";
          tongue.style.transform = "translateX(-50%)";
          break;
        case "left":
          tongue.style.left = "-10px";
          tongue.style.top = "50%";
          tongue.style.transform = "translateY(-50%) rotate(90deg)";
          break;
        case "right":
          tongue.style.right = "-10px";
          tongue.style.top = "50%";
          tongue.style.transform = "translateY(-50%) rotate(90deg)";
          break;
      }
    }
    board.appendChild(el);
  });

  // Draw food
  const foodEl = document.createElement("div");
  foodEl.style.gridColumn = food.x;
  foodEl.style.gridRow = food.y;
  foodEl.classList.add("food");
  board.appendChild(foodEl);
}

function moveSnake() {
  direction = newDirection;
  const head = { ...snake[0] };

  switch (direction) {
    case "up": head.y--; break;
    case "down": head.y++; break;
    case "left": head.x--; break;
    case "right": head.x++; break;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    if (score % 50 === 0) nextLevel();
    food = randomFood();
  } else {
    snake.pop();
  }

  if (isGameOver()) {
    clearInterval(interval);
    alert("💀 Game Over! Final Score: " + score + " [ click on start game ]");
    startBtn.disabled = false;
    return;
  }

  drawBoard();
  updateDisplay();
}

function isGameOver() {
  const head = snake[0];
  if (head.x < 1 || head.x > gridSize || head.y < 1 || head.y > gridSize)
    return true;
  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) return true;
  }
  return false;
}

function randomFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * gridSize) + 1,
      y: Math.floor(Math.random() * gridSize) + 1,
    };
  } while (snake.some((seg) => seg.x === newFood.x && seg.y === newFood.y));
  return newFood;
}

function nextLevel() {
  level++;
  speed -= 20;
  clearInterval(interval);
  interval = setInterval(moveSnake, speed);
  board.style.borderColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
}

function changeDirection(e) {
  switch (e.key) {
    case "ArrowUp":
      if (direction !== "down") newDirection = "up";
      break;
    case "ArrowDown":
      if (direction !== "up") newDirection = "down";
      break;
    case "ArrowLeft":
      if (direction !== "right") newDirection = "left";
      break;
    case "ArrowRight":
      if (direction !== "left") newDirection = "right";
      break;
  }
}

function setupSwipeControls() {
  let startX, startY;
  board.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
  });

  board.addEventListener("touchmove", (e) => {
    if (!startX || !startY) return;
    const touch = e.touches[0];
    const diffX = touch.clientX - startX;
    const diffY = touch.clientY - startY;

    if (Math.abs(diffX) > Math.abs(diffY)) {
      newDirection = diffX > 0 && direction !== "left" ? "right" : diffX < 0 && direction !== "right" ? "left" : newDirection;
    } else {
      newDirection = diffY > 0 && direction !== "up" ? "down" : diffY < 0 && direction !== "down" ? "up" : newDirection;
    }
    startX = null;
    startY = null;
  });
}

startBtn.addEventListener("click", () => {
  initGame();
  startBtn.disabled = true;
  clearInterval(interval);
  interval = setInterval(moveSnake, speed);
});

document.addEventListener("keydown", changeDirection);
setupSwipeControls();
