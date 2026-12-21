// 겨울 풍경과 봉투 장식에 함께 쓰는 Canvas 도구
const byId = (id) => document.getElementById(id);
// card.js에서도 이 설정을 읽는다. 페이지가 열린 뒤 시스템 설정을 바꿔도 반영된다.
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

// 같은 크기로 다시 그리면 별과 나무가 원래 자리에 오도록 난수 순서를 고정한다.
let seed = 348;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function prepareCanvas(canvas, width, height) {
  // 고해상도 기기에서도 캔버스 한 변은 화면의 두 배까지만 키운다.
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return ctx;
}

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.fill();
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  circle(ctx, x, y, radius, gradient);
}

// 좌표는 x, y 순서로 두 개씩 받는다.
function polygon(ctx, color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    ctx.lineTo(points[i], points[i + 1]);
  }
  ctx.closePath();
  ctx.fill();
}

function star(ctx, x, y, radius, color, tips = 4) {
  const points = [];
  for (let i = 0; i < tips * 2; i++) {
    const angle = (i * Math.PI) / tips;
    const length = i % 2 ? radius * (tips === 4 ? 0.17 : 0.48) : radius;
    points.push(x + Math.sin(angle) * length, y - Math.cos(angle) * length);
  }
  polygon(ctx, color, ...points);
}

// 숲과 오두막 ---------------------------------------------------------------

// 밑동을 원점으로 옮겨 높이 1인 소나무를 그린 뒤 원하는 크기로 확대한다.
function drawPine(ctx, x, y, height, color, snowColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height, height);
  ctx.fillStyle = color;
  ctx.fillRect(-0.014, -1, 0.028, 1);
  for (let i = 1; i <= 13; i++) {
    const depth = i / 14;
    const halfWidth = depth * 0.24 + 0.012;
    for (const side of [-1, 1]) {
      const edge = halfWidth * side * (0.77 + random() * 0.33);
      const rowY = depth - 1;
      polygon(
        ctx,
        color,
        0,
        rowY - 0.15,
        edge,
        rowY,
        edge * 0.72,
        rowY - 0.014,
        edge * 0.88,
        rowY + 0.025,
        0,
        rowY - 0.045,
      );
      if (snowColor) {
        polygon(
          ctx,
          snowColor,
          0,
          rowY - 0.15,
          edge * 0.98,
          rowY,
          edge * 0.72,
          rowY - 0.02,
          edge * 0.49,
          rowY - 0.065,
          edge * 0.32,
          rowY - 0.05,
          0,
          rowY - 0.11,
        );
      }
    }
  }
  ctx.restore();
}

function drawCabin(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  polygon(ctx, "#392934", -55, 0, -55, -43, 15, -43, 15, 0);
  polygon(ctx, "#754332", 10, 0, 10, -43, 38, -81, 66, -43, 66, 0);
  ctx.fillStyle = "#402939";
  ctx.fillRect(-28, -92, 11, 32);
  polygon(ctx, "#adc9e4", -67, -40, -36, -83, 39, -83, 9, -40);
  polygon(
    ctx,
    "#eff6ff",
    -67,
    -40,
    -62,
    -47,
    7,
    -47,
    38,
    -86,
    75,
    -39,
    67,
    -39,
    38,
    -74,
    11,
    -38,
  );
  ctx.fillStyle = "#352732";
  ctx.fillRect(30, -32, 16, 32);

  // 창문, 처마 전구, 굴뚝 연기 순으로 마무리한다.
  for (const [windowX, windowY] of [
    [-36, -22],
    [-8, -22],
    [38, -52],
    [55, -20],
  ]) {
    glow(ctx, windowX, windowY, 34, "#ff9436cc");
    ctx.fillStyle = "#ffe395";
    for (const dx of [-6, 1]) {
      for (const dy of [-8, 1]) {
        ctx.fillRect(windowX + dx, windowY + dy, 5, 7);
      }
    }
  }
  for (let i = 0; i < 11; i++) {
    circle(ctx, -61 + i * 6.6, -38, 1.25, "#ffda82");
  }
  for (let i = 0; i < 13; i++) {
    circle(ctx, -22 + i * 2 + 5 * Math.sin(i * 0.6), -100 - i * 5, 4 + i * 0.6, "#f1e6ff10");
  }
  ctx.restore();
}

// 배경 색상과 눈 설정 -------------------------------------------------------
const SKY_STOPS = [
  [0, "#061126"],
  [0.43, "#102748"],
  [0.66, "#234771"],
  [0.84, "#678aaf"],
  [1, "#f0ccd0"],
];
const MAX_FLAKES = 220;
const SNOW_SPEED = 0.017;

function drawSky(ctx, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  for (const [position, color] of SKY_STOPS) {
    sky.addColorStop(position, color);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < (width * height) / 1700; i++) {
    const x = random() * width;
    const y = random() * height * 0.8;
    const radius = random();
    // 가운데에는 작은 별만 남겨 제목과 날짜 위에 밝은 별이 겹치지 않게 한다.
    const nearTitle = x > width * 0.18 && x < width * 0.82 && y < height * 0.36;
    if (radius > 0.91 && !nearTitle) {
      glow(ctx, x, y, 14, "#ffc57033");
      star(ctx, x, y, 2 + random() * 4, "#ffe4a7");
    } else {
      circle(ctx, x, y, radius * 1.15, nearTitle ? "#fffbda66" : "#fffbdab3");
    }
  }
}

function drawMoon(ctx, width, height) {
  // 정사각형에 가까운 창에서는 제목이 양옆까지 차므로 달을 왼쪽 위로 옮긴다.
  const wide = width > height * 1.2;
  const x = width * (wide ? 0.135 : 0.1);
  const y = height * (wide ? 0.15 : 0.07);
  const radius = Math.min(29, width * 0.04, height * 0.034);
  glow(ctx, x, y, radius * 4, "#ffe69655");
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.45);
  ctx.beginPath();
  ctx.arc(0, 0, radius, -1.3, 1.3, true);
  ctx.bezierCurveTo(
    -0.67 * radius,
    0.59 * radius,
    -0.67 * radius,
    -0.59 * radius,
    0.267 * radius,
    -0.964 * radius,
  );
  ctx.fillStyle = "#fff1bf";
  ctx.fill();
  ctx.restore();
}

function drawHills(ctx, width, height) {
  // 먼 언덕부터 그려야 가까운 눈밭이 뒤쪽 나무 밑동을 덮는다.
  const scale = Math.min(width / 1150, height / 790);
  for (let layer = 0; layer < 3; layer++) {
    const hillY = (x) =>
      height *
      (0.83 +
        layer * 0.068 +
        0.035 * Math.sin((5 * x) / width + layer * 2) -
        0.105 * Math.pow((2 * x) / width - 1, 4));
    for (let x = 0; x < width; x += 5 + random() * 12) {
      drawPine(
        ctx,
        x,
        hillY(x) + 6,
        (25 + random() * 92) * (0.5 + scale * 0.5),
        ["#48688f", "#23466c", "#102e53"][layer],
      );
    }
    if (layer === 1) {
      drawCabin(ctx, width * 0.815, hillY(width * 0.815) + 4, scale * 1.08);
    }
    const outline = [0, height];
    for (let x = 0; x < width + 5; x += 4) {
      outline.push(x, hillY(x));
    }
    polygon(ctx, ["#86a4c5", "#bfd3eb", "#e3edfa"][layer], ...outline, width, height);
  }
}

function drawForeground(ctx, width, height) {
  // 양쪽 가장자리에서의 거리와 나무 높이를 화면 비율로 지정한다.
  for (const side of [0, 1]) {
    for (const [offset, heightRatio] of [
      [0.12, 0.25],
      [0.023, 0.52],
      [0.07, 0.34],
      [-0.024, 0.43],
      [0.16, 0.16],
    ]) {
      const x = width * Math.abs(side - offset);
      const treeHeight = height * heightRatio * Math.min(1, (width / height) * 1.4);
      drawPine(ctx, x, height * 1.035, treeHeight, "#102a48", "#5f82a7");
      for (let t = 0; t < treeHeight / 10; t++) {
        const depth = random();
        const lightX = x + (random() - 0.5) * depth * treeHeight * 0.39;
        const y = height * 1.035 - treeHeight * (1 - depth);
        glow(ctx, lightX, y, 8, "#ffb74977");
        circle(ctx, lightX, y, 1.2, "#ffe697cc");
      }
    }
  }
}

// 고정 배경은 창 크기가 바뀔 때만 다시 그리고, 눈은 별도 캔버스에서 움직인다.
let flakes = [];
let snowContext;

function drawLandscape() {
  seed = 33;
  const width = innerWidth;
  const height = innerHeight;
  const sky = prepareCanvas(byId("sky"), width, height);
  drawSky(sky, width, height);
  drawMoon(sky, width, height);
  drawHills(sky, width, height);
  drawForeground(sky, width, height);

  snowContext = prepareCanvas(byId("snow"), width, height);
  // 한 줄은 [왼쪽 위치, 시작 높이, 반지름]이다. 넓은 화면일수록 눈송이를 더 만든다.
  flakes = Array.from({ length: Math.min(MAX_FLAKES, width / 6 + 45) }, () => [
    random() * width,
    random() * height,
    random() * 2 + 0.45,
  ]);
  drawSnow(0);
}

function drawSnow(time) {
  snowContext.clearRect(0, 0, innerWidth, innerHeight);
  for (const [x, y, radius] of flakes) {
    // 큰 눈송이일수록 빨리 내리고 화면 아래로 벗어나면 위에서 다시 시작한다.
    const drift = 14 * Math.sin(time / 3000 + y);
    const top = ((y + time * radius * SNOW_SPEED) % (innerHeight + 8)) - 4;
    circle(snowContext, x + drift, top, radius, "#ffffff88");
  }
}

// 동작 줄이기를 켜면 눈송이는 남겨 두고 다음 프레임 예약만 멈춘다.
let snowFrame;

function animateSnow(time) {
  drawSnow(time);
  snowFrame = requestAnimationFrame(animateSnow);
}

function updateSnowMotion() {
  cancelAnimationFrame(snowFrame);
  if (!motionPreference.matches) {
    snowFrame = requestAnimationFrame(animateSnow);
  }
}

drawLandscape();
updateSnowMotion();
addEventListener("resize", drawLandscape);
motionPreference.addEventListener("change", updateSnowMotion);
