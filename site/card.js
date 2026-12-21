// 자주 바꾸는 설정 ----------------------------------------------------------
// 시간은 밀리초 단위다. 트리의 등장 속도는 style.css의 rise에서 조절한다.
const SPARK_COUNT = 46;
const SPARK_DELAY_MS = 550;
const BEAT_MS = 410;
const TREE_WAIT_MS = 1800; // 그림을 기다리는 최대 시간. 넘기면 편지부터 보여 준다.

// 화면 요소 — 이름을 바꾸면 index.html의 id와 style.css의 선택자도 맞춰 준다.
const card = byId("card");
const mail = byId("mail");
const tree = byId("tree");
const action = byId("action");
const again = byId("again");
const noteDialog = byId("note");

// 봉투 장식 — winter.js의 그리기 도구를 사용한다. 좌표는 1200 × 900 기준이다.
function drawTwig(ctx, x, y, angle, length) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  polygon(ctx, "#805535", -3, 0, 0, -length, 3, 0);

  // 줄기 양쪽으로 솔잎을 그린다. 3은 잎 사이 간격이고 끝으로 갈수록 잎이 짧아진다.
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
// 맨 위의 별부터 전구 줄마다 한 줄씩 적었다. 예) [50, 7.3]은 가로 중앙, 위에서 7.3%.
// prettier-ignore
const TREE_LIGHTS = [
  [50, 7.3],
  [45.4, 19.4], [49.5, 17.2], [51.3, 15.7],
  [41.4, 25.6], [44.4, 27.4],
  [50.7, 32.3], [56, 34.5], [60.6, 32.9],
  [35.6, 41.2], [40.3, 41.5], [44.8, 39],
  [59.1, 48.2], [63.2, 47.1], [66.4, 45.2],
  [30.4, 52.7], [35, 55.8], [41.6, 53.9],
  [58.7, 62.8], [62.4, 64.2], [66.7, 63.3], [70.5, 60.4],
  [29.9, 66.1], [33.3, 67.1], [40.8, 64.8],
];

function addTreeLights() {
  TREE_LIGHTS.forEach(([left, top], index) => {
    const light = document.createElement("span");
    light.className = index === 0 ? "tree-light topper" : "tree-light";
    light.style.left = `${left}%`;
    light.style.top = `${top}%`;

    // 음수 지연 시간을 주어 트리가 나타나는 순간부터 전구마다 밝기가 다르게 한다.
    light.style.animationDelay = `-${index * 1.37}s`;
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
  // 첫 재생 때만 오디오 환경을 만든다. 각 음은 별도의 발진기로 울려 잔향이 겹친다.
  audio ??= new AudioContext();
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const start = audio.currentTime + delaySeconds;
  oscillator.frequency.value = 440 * 2 ** (semitones / 12);

  // 0.064가 최대 음량이다. 0.015초 만에 커지고 1.9초에 걸쳐 잦아든다.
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
  byId("music-hint").hidden = true;
  // 타이머를 멈추면 새 음이 시작되지 않고, suspend는 이미 울리는 소리도 멈춘다.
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

// 봉투가 열릴 때의 별 효과 --------------------------------------------------
function burst() {
  for (let i = 0; i < SPARK_COUNT; i++) {
    const spark = document.createElement("i");
    // 약 137.5도씩 방향을 틀어 고르게 퍼뜨린다. y에서 10을 빼면 위로 10em 올라간다.
    const angle = i * 2.4;
    const distance = 16 + Math.random() * 20;
    const x = Math.sin(angle) * distance;
    const y = Math.cos(angle) * distance * 0.7 - 10;
    spark.className = "spark";
    spark.setAttribute("aria-hidden", "true");
    tree.parentElement.append(spark);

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
    // 여러 번 다시 봐도 보이지 않는 별이 문서에 쌓이지 않게 한다.
    flight.onfinish = () => spark.remove();
  }
}

// 봉투 → 트리 → 편지 -------------------------------------------------------
// 이미지 다운로드는 페이지를 열자마자 시작한다. 먼저 누른 경우에만 잠시 기다린다.
// 실패하거나 너무 오래 걸려도 편지는 열 수 있게 한다. 다음 클릭에서는 다시 확인한다.
async function isTreeReady() {
  const image = byId("tree-image");
  // 파일이 깨졌을 때도 complete가 참이므로 실제 가로 길이까지 확인한다.
  if (image.complete) {
    return image.naturalWidth > 0;
  }

  // decode가 먼저 끝나면 바로 열고, 제한 시간이 먼저 지나면 대기만 끝낸다.
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(false), TREE_WAIT_MS);
  });
  try {
    return await Promise.race([image.decode().then(() => true), timeout]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function readLetter() {
  noteDialog.showModal();
  byId("letter").scrollTop = 0;
}

async function openGift() {
  // 연속 클릭과 키보드 입력을 함께 막는다. 트리 버튼은 처음부터 disabled다.
  mail.disabled = true;
  action.disabled = true;
  byId("music-hint").hidden = true;

  if (!(await isTreeReady())) {
    mail.disabled = false;
    action.disabled = false;
    action.focus({ preventScroll: true });
    readLetter();
    return;
  }

  card.classList.add("open");
  if (!motionPreference.matches) {
    burst();
  }
  if (musicTimer) {
    // 배경 음악이 켜져 있을 때만 트리 등장에 맞춰 네 음을 차례로 울린다.
    [3, 7, 10, 15].forEach((note, index) => playBell(note, 0.5 + index * 0.14));
  }

  // CSS 시간을 이곳에 중복해서 적지 않는다. 트리 자체의 등장 효과만 기다린다.
  // 자식 전구의 무한 반복은 제외하고, 도중에 동작 줄이기를 켜서 취소돼도 진행한다.
  const animations = tree.getAnimations();
  await Promise.allSettled(animations.map((animation) => animation.finished));

  tree.disabled = false;
  action.disabled = false;
  again.hidden = false;
  // 동작 줄이기에서는 아직 봉투에 포커스가 남아 있을 수 있다.
  // 연출 중 사용자가 카드 밖의 음악 버튼으로 옮긴 포커스는 그대로 둔다.
  if (document.activeElement === document.body || card.contains(document.activeElement)) {
    action.focus({ preventScroll: true });
  }
}

function resetCard() {
  // 음악은 사용자가 선택한 상태로 두고 화면만 처음으로 돌린다.
  card.querySelectorAll(".spark").forEach((spark) => spark.remove());
  card.classList.remove("open");
  tree.disabled = true;
  mail.disabled = false;
  again.hidden = true;
  action.focus({ preventScroll: true });
}

function closeOnBackdrop(event) {
  // 모바일에는 마우스가 없으므로 클릭 지점이 종이 바깥인지 좌표로 확인한다.
  if (event.target !== noteDialog) {
    return;
  }
  const { left, right, top, bottom } = noteDialog.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (x < left || x > right || y < top || y > bottom) {
    noteDialog.close();
  }
}

// 초기화와 버튼 연결 --------------------------------------------------------
drawEnvelopeDecorations();
addTreeLights();

byId("sound").onclick = toggleMusic;
mail.onclick = openGift;
tree.onclick = readLetter;
again.onclick = resetCard;
byId("close").onclick = () => noteDialog.close();
noteDialog.onclick = closeOnBackdrop;

// 아래 버튼을 눌러도 봉투나 트리를 직접 눌렀을 때와 똑같이 동작한다.
action.onclick = () => {
  if (card.classList.contains("open")) {
    readLetter();
  } else {
    openGift();
  }
};
