// ===== 惩罚数据 =====
const punishments = [
  {
    emoji: '🧋',
    label: '买奶茶',
    desc: '立刻去买师姐最爱喝的奶茶，不许讨价还价！'
  },
  {
    emoji: '💌',
    label: '道歉信',
    desc: '认认真真写一封道歉信，字数不少于200字！'
  },
  {
    emoji: '💆',
    label: '按摩服务',
    desc: '为师姐提供30分钟专业肩颈按摩服务！'
  },
  {
    emoji: '🍰',
    label: '买蛋糕',
    desc: '去买师姐最爱的甜品蛋糕，要有草莓的那种！'
  },
  {
    emoji: '🎬',
    label: '陪看电影',
    desc: '陪师姐看一部她选的电影，全程不许玩手机！'
  },
  {
    emoji: '🌹',
    label: '送鲜花',
    desc: '买一束漂亮的鲜花送给师姐，要亲手递上！'
  },
  {
    emoji: '🍜',
    label: '做一顿饭',
    desc: '亲手为师姐做一顿丰盛的晚餐，不许点外卖！'
  },
  {
    emoji: '🧹',
    label: '做家务',
    desc: '把师姐的房间打扫得干干净净的，不许偷懒！'
  }
];

// 九宫格顺序：顺时针从左上角开始，中间是按钮
// 位置索引: 0=左上, 1=上中, 2=右上, 3=右中, 4=右下, 5=下中, 6=左下, 7=左中, 8=中央(按钮)
const ORDER = [0, 1, 2, 3, 4, 5, 6, 7]; // 顺时针顺序（对应惩罚索引）

// ===== 状态 =====
let isSpinning = false;
let currentHighlight = -1;
let spinTimer = null;

// ===== 初始化九宫格 =====
function initGrid() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  // 九宫格位置：0-8，其中4是中央按钮
  // 惩罚格子按顺时针排列：位置0,1,2,3,5,6,7,8 对应 punishment 0-7
  const positionMap = [0, 1, 2, 7, null, 3, 6, 5, 4];
  // positionMap[gridPos] = punishmentIndex (null = 中央按钮)

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');

    if (i === 4) {
      // 中央按钮
      cell.classList.add('center-btn');
      cell.id = 'centerBtn';
      cell.innerHTML = `
        <div class="btn-emoji">🎲</div>
        <div class="btn-label">开始！</div>
      `;
      cell.addEventListener('click', startSpin);
    } else {
      const pIdx = positionMap[i];
      const p = punishments[pIdx];
      cell.classList.add('punishment');
      cell.dataset.index = pIdx;
      cell.id = `cell-${pIdx}`;
      cell.innerHTML = `
        <div class="cell-emoji">${p.emoji}</div>
        <div class="cell-label">${p.label}</div>
      `;
    }

    grid.appendChild(cell);
  }
}

// ===== 获取顺时针顺序的格子元素 =====
function getCellsInOrder() {
  return ORDER.map(idx => document.getElementById(`cell-${idx}`));
}

// ===== 开始转动 =====
function startSpin() {
  if (isSpinning) return;
  isSpinning = true;

  const btn = document.getElementById('centerBtn');
  btn.classList.add('spinning');
  btn.querySelector('.btn-label').textContent = '决定惩罚中...';

  // 清除之前的高亮
  clearAllHighlights();
  updateResult('', '', '转动中，等待结果...');

  // 随机决定最终停在哪个格子
  const finalIndex = Math.floor(Math.random() * 8);

  // 动画参数
  const totalRounds = 3 + Math.floor(Math.random() * 2); // 3-4圈
  const totalSteps = totalRounds * 8 + finalIndex + 1;

  let step = 0;
  let delay = 80; // 初始速度

  function doStep() {
    const pos = step % 8;
    highlightCell(pos);

    step++;

    if (step >= totalSteps) {
      // 动画结束
      setTimeout(() => {
        finishSpin(finalIndex);
      }, 300);
      return;
    }

    // 速度变化：先加速后减速
    const progress = step / totalSteps;
    if (progress < 0.3) {
      delay = Math.max(60, delay - 5);
    } else if (progress > 0.7) {
      delay = Math.min(300, delay + 15);
    }

    spinTimer = setTimeout(doStep, delay);
  }

  doStep();
}

// ===== 高亮某个格子 =====
function highlightCell(orderIndex) {
  // 先清除所有高亮
  getCellsInOrder().forEach(cell => {
    if (cell) {
      cell.classList.remove('active', 'winner');
    }
  });

  const cells = getCellsInOrder();
  if (cells[orderIndex]) {
    cells[orderIndex].classList.add('active');
    currentHighlight = orderIndex;
  }
}

// ===== 清除所有高亮 =====
function clearAllHighlights() {
  getCellsInOrder().forEach(cell => {
    if (cell) cell.classList.remove('active', 'winner');
  });
  currentHighlight = -1;
}

// ===== 完成转动 =====
function finishSpin(winnerOrderIndex) {
  isSpinning = false;

  const btn = document.getElementById('centerBtn');
  btn.classList.remove('spinning');
  btn.querySelector('.btn-label').textContent = '再来！';

  // 设置获奖格子
  clearAllHighlights();
  const cells = getCellsInOrder();
  const winnerCell = cells[winnerOrderIndex];
  if (winnerCell) {
    winnerCell.classList.add('winner');
  }

  const winnerPunishment = punishments[ORDER[winnerOrderIndex]];

  // 更新结果区域
  updateResult(winnerPunishment.emoji, winnerPunishment.label, `抽中了「${winnerPunishment.label}」！`);

  // 延迟显示弹窗
  setTimeout(() => {
    showModal(winnerPunishment);
    launchConfetti();
  }, 500);
}

// ===== 更新结果文字 =====
function updateResult(emoji, label, text) {
  document.getElementById('resultEmoji').textContent = emoji;
  document.getElementById('resultText').textContent = text;
}

// ===== 显示弹窗 =====
function showModal(punishment) {
  document.getElementById('modalEmoji').textContent = punishment.emoji;
  document.getElementById('modalResult').textContent = punishment.label;
  document.getElementById('modalDesc').textContent = punishment.desc;

  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('show');
}

// ===== 关闭弹窗 =====
function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('show');
}

// ===== 彩纸效果 =====
function launchConfetti() {
  const colors = ['#ff69b4', '#ff1493', '#ffb3d1', '#ff80ab', '#ffd6e8', '#c2185b', '#fff'];
  const count = 40;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.classList.add('confetti');
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-20px';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.width = (6 + Math.random() * 8) + 'px';
      confetti.style.height = (6 + Math.random() * 8) + 'px';
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      confetti.style.animationDuration = (1.5 + Math.random() * 2) + 's';
      confetti.style.animationDelay = '0s';
      document.body.appendChild(confetti);

      setTimeout(() => confetti.remove(), 4000);
    }, i * 50);
  }
}

// ===== 事件绑定 =====
document.addEventListener('DOMContentLoaded', () => {
  initGrid();

  document.getElementById('modalBtn').addEventListener('click', closeModal);

  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modalOverlay')) {
      closeModal();
    }
  });
});
