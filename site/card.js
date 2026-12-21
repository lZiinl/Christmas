// 봉투 장식과 트리 그림은 winter.js의 그리기 함수를 함께 사용한다.
const SPARK_COUNT = 46;
const SPARK_DELAY_MS = 550;
const BEAT_MS = 410;

// 봉투와 트리에 공통으로 쓰는 솔가지
function drawTwig(ctx, x, y, angle, length) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  polygon(ctx, "#805535", -3, 0, 0, -length, 3, 0);
  for (let i = 0; i < length; i += 3) {
    for (const side of [-1, 1]) {
      const needleWidth = (24 + random() * 30) * side * (1 - (i / length) * 0.45);
      polygon(
        ctx,
        ["#164439", "#246550", "#488162", "#133f37"][Math.floor(random() * 4)],
        0,
        -i,
        needleWidth,
        -i - 20 - random() * 36,
        0,
        -i - 9,
      );
    }
  }
  ctx.restore();
}

function drawEnvelopeDecorations() {
  // 가지마다 시작점 x, y와 회전각(라디안), 길이를 지정한다.
  const ctx = byId("sprigs").getContext("2d");
  for (const [x, y, angle, length] of [
    [260, 330, -0.55, 260],
    [255, 300, -1, 210],
    [230, 260, 0.31, 185],
    [960, 690, 1.25, 200],
    [980, 680, 1.77, 160],
    [945, 660, 2, 178],
  ]) {
    drawTwig(ctx, x, y, angle, length);
  }

  // 빨간 열매
  for (const [x, y] of [
    [180, 167],
    [213, 133],
    [225, 180],
    [1080, 690],
    [1054, 735],
    [1101, 735],
  ]) {
    circle(ctx, x, y, 24, "#8d1023");
    circle(ctx, x - 4, y - 4, 19, "#c8252c");
    circle(ctx, x - 11, y - 10, 5, "#ffab89");
  }

  // 사탕 지팡이는 흰색 곡선 위에 빨간 점선을 겹친다.
  ctx.save();
  ctx.translate(935, 235);
  ctx.rotate(0.4);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 200);
  ctx.lineTo(0, -70);
  ctx.arc(62, -70, 62, Math.PI, 2 * Math.PI);
  ctx.lineWidth = 49;
  ctx.strokeStyle = "#fff5dc";
  ctx.stroke();
  ctx.lineCap = "butt";
  ctx.strokeStyle = "#d33736";
  ctx.setLineDash([24, 26]);
  ctx.stroke();
  ctx.restore();
}

// 트리 캔버스는 960 × 880이며 중심선은 x = 480이다.
const tree = byId("tree");
const lights = [];

function drawTreeBackdrop(ctx) {
  glow(ctx, 480, 450, 435, "#ffd18c59");
  for (let i = 0; i < 62; i++) {
    star(ctx, 90 + random() * 780, 60 + random() * 710, 4 + random() * 11, "#ffe59a");
  }
  ctx.fillStyle = "#d7e9ff";
  ctx.beginPath();
  ctx.ellipse(480, 821, 387, 54, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#fff8ea";
  ctx.beginPath();
  ctx.ellipse(480, 813, 373, 46, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#713c26";
  ctx.fillRect(450, 740, 60, 89);
}

function drawBranches(ctx) {
  // 아래에서 위로 가지를 겹치고 두 층마다 전구 줄을 늘어뜨린다.
  for (let row = 8; row >= 0; row--) {
    const y = 175 + row * 68;
    const halfWidth = 70 + row * 29;
    polygon(
      ctx,
      "#103e37",
      480,
      y - 108,
      480 - halfWidth,
      y + 20,
      480,
      y + 74,
      480 + halfWidth,
      y + 20,
    );
    for (let offset = -halfWidth; offset <= halfWidth; offset += 13) {
      drawTwig(
        ctx,
        480 + offset * 0.54,
        y - 65 + random() * 18,
        Math.PI - (offset / halfWidth) * 0.98,
        130 + random() * 25,
      );
    }

    if (row % 2 === 0) {
      ctx.beginPath();
      for (let offset = -halfWidth; offset <= halfWidth; offset += 2) {
        const x = 480 + offset;
        const lightY = y + 58 - 66 * (offset / halfWidth) ** 2;
        ctx.lineTo(x, lightY);
        if ((offset + halfWidth) % 28 === 0) {
          lights.push([x, lightY]);
        }
      }
      ctx.strokeStyle = "#dcaa58";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
}

function drawOrnaments(ctx) {
  for (const [x, y] of lights) {
    glow(ctx, x, y, 32, "#ffb733");
    circle(ctx, x, y, 6, "#fff5ba");
  }

  for (let row = 0; row < 8; row++) {
    for (let column = 0; column <= Math.floor(row / 2) + 1; column++) {
      const halfWidth = 60 + row * 29;
      const x =
        480 - halfWidth + (column * 2 * halfWidth) / (Math.floor(row / 2) + 1) + random() * 25;
      const y = 240 + row * 63 + random() * 34;
      const radius = 14 + random() * 9;
      const red = (row + column) % 2;
      circle(ctx, x, y, radius, red ? "#9e1424" : "#c08031");
      circle(ctx, x - 3, y - 3, radius * 0.83, red ? "#eb4030" : "#ffce62");
      circle(ctx, x - 7, y - 8, 4, "#fff4ca");
    }
  }

  // 꼭대기 별
  glow(ctx, 480, 89, 100, "#ffce57");
  star(ctx, 480, 89, 65, "#ffc054", 5);
  star(ctx, 480, 84, 48, "#fff1a7", 5);
}

function drawGifts(ctx) {
  // 각 선물의 중심 x, y와 너비, 상자 색, 리본 색
  for (const [x, y, width, boxColor, ribbonColor] of [
    [197, 769, 124, "#ae192e", "#ffc777"],
    [765, 778, 146, "#ecc282", "#b72530"],
    [649, 813, 99, "#b82029", "#ffdc86"],
    [320, 813, 98, "#faf0d5", "#a52b2b"],
  ]) {
    ctx.fillStyle = boxColor;
    ctx.fillRect(x - width / 2, y - width * 0.44, width, width * 0.88);
    ctx.fillStyle = "#0003";
    ctx.fillRect(x - width / 2, y - width * 0.25, width, 9);
    ctx.fillStyle = boxColor;
    ctx.fillRect(x - width * 0.54, y - width * 0.45, width * 1.08, width * 0.2);
    ctx.fillStyle = ribbonColor;
    ctx.fillRect(x - width * 0.085, y - width * 0.45, width * 0.17, width * 0.89);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        x + side * width * 0.14,
        y - width * 0.55,
        width * 0.16,
        width * 0.08,
        side * 0.5,
        0,
        7,
      );
      ctx.strokeStyle = ribbonColor;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
  }
}

// 솔잎까지 매 프레임 다시 그리지 않도록 완성된 그림을 복사해 둔다.
function prepareTree() {
  seed = 725;
  const ctx = tree.getContext("2d");
  drawTreeBackdrop(ctx);
  drawBranches(ctx);
  drawOrnaments(ctx);
  drawGifts(ctx);

  const snapshot = document.createElement("canvas");
  snapshot.width = tree.width;
  snapshot.height = tree.height;
  snapshot.getContext("2d").drawImage(tree, 0, 0);
  return snapshot;
}

function shimmer(time) {
  if (!document.body.classList.contains("open")) {
    return;
  }
  const ctx = tree.getContext("2d");
  ctx.clearRect(0, 0, tree.width, tree.height);
  ctx.drawImage(treeSnapshot, 0, 0);

  for (const [x, y] of lights) {
    if (Math.sin(time * 0.003 + x) > 0.62) {
      star(ctx, x, y, 15 + 5 * Math.sin(time * 0.005 + x), "#fff9d0");
    }
  }
  requestAnimationFrame(shimmer);
}

// 음악 --------------------------------------------------------------------
// 라(440Hz)를 0으로 두고 반음 단위로 적는다. null은 한 박자 쉼표다.
// prettier-ignore
const MELODY = [
  3, 8, 8, 10, 8, 7, 5, 5,
  5, 10, 10, 12, 10, 8, 7, 3,
  3, 12, 12, 13, 12, 10, 8, 5,
  3, 3, 5, 10, 7, 8, null, null,
];
let audio;
let musicTimer;
let step = 0;

function playBell(semitones, delaySeconds = 0) {
  audio ??= new AudioContext();
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const start = audio.currentTime + delaySeconds;
  oscillator.frequency.value = 440 * 2 ** (semitones / 12);
  // 짧게 울린 뒤 소리가 천천히 사라지게 한다.
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.064, start + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.9);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + 2);
}

function playNextNote() {
  const note = MELODY[step++ % MELODY.length];
  if (note !== null) {
    playBell(note);
  }
}

function toggleMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
    audio.suspend();
  } else {
    audio?.resume();
    playNextNote();
    musicTimer = setInterval(playNextNote, BEAT_MS);
  }
  byId("sound").setAttribute("aria-pressed", String(Boolean(musicTimer)));
  byId("sound").setAttribute("aria-label", musicTimer ? "음악 끄기" : "음악 켜기");
}

// 카드 열기와 다시 보기 -----------------------------------------------------
function burst() {
  for (let i = 0; i < SPARK_COUNT; i++) {
    const spark = document.createElement("i");
    const angle = i * 2.4;
    const distance = 16 + Math.random() * 20;
    const x = Math.sin(angle) * distance;
    const y = Math.cos(angle) * distance * 0.7 - 10;
    spark.className = "spark";
    spark.setAttribute("aria-hidden", "true");
    document.querySelector("section").append(spark);

    const flight = spark.animate(
      [
        { transform: "scale(0)" },
        { opacity: 1, offset: 0.22 },
        { opacity: 0, transform: `translate(${x}em, ${y}em) rotate(150deg) scale(1.6)` },
      ],
      {
        delay: SPARK_DELAY_MS + Math.random() * 320,
        duration: 1050 + Math.random() * 550,
        easing: "ease-out",
        fill: "both",
      },
    );
    flight.onfinish = () => spark.remove();
  }
}

function openCard() {
  // 첫 클릭은 CSS의 .open 연출을 시작하고 두 번째 클릭은 편지를 띄운다.
  if (document.body.classList.contains("open")) {
    byId("note").showModal();
    return;
  }

  document.body.classList.add("open");
  byId("mail").disabled = true;
  byId("label").textContent = "편지 읽기";
  byId("again").hidden = false;

  if (!reduceMotion) {
    burst();
    requestAnimationFrame(shimmer);
  }
  if (musicTimer) {
    [3, 7, 10, 15].forEach((note, index) => playBell(note, 0.5 + index * 0.14));
  }
}

function resetCard() {
  document.querySelectorAll(".spark").forEach((spark) => spark.remove());
  document.body.classList.remove("open");
  byId("mail").disabled = false;
  byId("label").textContent = "편지 열기";
  byId("again").hidden = true;
  byId("action").focus({ preventScroll: true });
}

drawEnvelopeDecorations();
const treeSnapshot = prepareTree();

byId("sound").onclick = toggleMusic;
byId("mail").onclick = openCard;
byId("action").onclick = openCard;
tree.onclick = openCard;
byId("again").onclick = resetCard;

const noteDialog = byId("note");
byId("close").onclick = () => noteDialog.close();
noteDialog.onclick = (event) => {
  // 편지 안쪽을 누르면 계속 읽을 수 있도록 바깥 배경에서만 닫는다.
  if (event.target === noteDialog && !noteDialog.matches(":hover")) {
    noteDialog.close();
  }
};
