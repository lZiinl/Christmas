// 봉투 장식과 트리 그림은 winter.js의 그리기 함수를 함께 사용한다.
const SPARK_COUNT = 46;
const SPARK_DELAY_MS = 550;
const BEAT_MS = 410;

// 봉투 가장자리의 솔가지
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

// 원본 이미지에서 전구가 있는 위치를 왼쪽과 위쪽 기준 백분율로 적는다.
// 첫 번째 좌표는 꼭대기 별이고 나머지는 가지 사이의 전구다.
// prettier-ignore
const TREE_LIGHTS = [
  [50.2, 6.8],
  [45.4, 14.6], [50.4, 17], [58, 18.8], [42.1, 19],
  [52.4, 23.2], [42.7, 26], [34.5, 28.3], [66.8, 29.4],
  [29.2, 34.7], [47.3, 35.5], [69.7, 37.5], [42, 40],
  [54.5, 40.5], [62.5, 41.9], [28.2, 43.2], [72.5, 41.3],
  [37.9, 45.4], [50.3, 47.9], [65.2, 46.7], [76, 49.2],
  [24, 50.6], [58, 53.4], [80.5, 54], [42.5, 54.5],
  [63.1, 57.4], [32.4, 60.9], [19.9, 64.2], [74, 61.1],
  [50, 64.6], [40.5, 67], [25.7, 67.9], [64.6, 71.9],
  [78.2, 66.8], [47.5, 74], [10.6, 68.9],
];

const tree = byId("tree");

function addTreeLights() {
  TREE_LIGHTS.forEach(([left, top], index) => {
    const light = document.createElement("span");
    light.className = index === 0 ? "tree-light topper" : "tree-light";
    light.style.left = `${left}%`;
    light.style.top = `${top}%`;

    // 음수 지연 시간을 주어 트리가 나타나는 순간부터 전구마다 밝기가 다르게 한다.
    light.style.animationDelay = `-${(index * 1.37) % 3.2}s`;
    tree.append(light);
  });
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
addTreeLights();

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
