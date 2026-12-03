import { COMPONENTS, addNode, createArchitecture, evaluateDesign, moveNode, runCommand } from './architecture.js';
import { blueprintFor } from './blueprints.js';
import { simulate } from './rules.js';

const labelFor = (type) => COMPONENTS.find((item) => item.type === type)?.label ?? type;

export function mountBuilder(container, level, index, callbacks = {}) {
  let board = createArchitecture();
  let connectMode = false;
  let connectionStart = null;
  let drag = null;

  let succeeded = false;
  const blueprint = level.blueprint ?? blueprintFor(level.moduleIndex - 1, (level.number - 1) % 5);

  container.innerHTML = `
    <div class="lesson-top"><span>LEVEL ${String(index + 1).padStart(2, '0')} / 50</span><span>${level.module} · ${level.id.toUpperCase()}</span></div>
    <h2>${level.title}</h2>
    <p class="scenario">${level.scenario}</p>
    <div class="metrics"><div><small>LATENCY</small><strong>${level.baseline.latency} <i>ms</i></strong></div><div><small>MONTHLY COST</small><strong>$${level.baseline.cost}<i>k</i></strong></div><div><small>AVAILABILITY</small><strong>${level.baseline.availability}<i>%</i></strong></div></div>
    <section class="builder" aria-label="System design builder">
      <div class="builder-heading"><div><p class="eyebrow">ARCHITECTURE LAB · BUILD IT</p><h3>${blueprint.goal}</h3></div><span class="builder-count"><b id="node-count">0</b> khối</span></div>
      <div class="builder-layout">
        <aside class="palette-panel"><div class="palette-title"><b>COMPONENTS</b><small>Kéo vào bàn hoặc click để thêm</small></div><input id="component-search" class="component-search" type="search" placeholder="Tìm component…" aria-label="Tìm component"><div class="component-palette">${COMPONENTS.map(({ type, label, icon }) => `<button class="component-btn" type="button" draggable="true" data-component="${type}" title="${label}"><span>${icon}</span><b>${label}</b></button>`).join('')}</div></aside>
        <div class="workspace-wrap"><div class="workspace-toolbar"><span>WORKSPACE <small>· kéo khối để sắp xếp</small></span><button id="connect-mode" class="quiet" type="button">＋ Nối khối</button></div><div id="workspace" class="workspace" aria-label="Bàn thiết kế hệ thống"><svg class="connections" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#65d8b0"/></marker></defs><g id="connection-lines"></g></svg><div class="workspace-empty">Kéo component vào đây<br><small>hoặc gõ lệnh bên dưới</small></div><div id="system-nodes" class="system-nodes"></div></div></div>
      </div>
      <form id="command-form" class="command-form"><span class="command-prompt">$</span><input id="command-input" autocomplete="off" spellcheck="false" aria-label="Lệnh thiết kế hệ thống" placeholder="add cache  ·  connect api cache  ·  remove cache-1"><button type="submit">Chạy lệnh ↵</button></form>
      <div class="builder-actions"><div class="builder-hints"><button id="builder-hint" class="quiet" type="button">☼ Gợi ý</button><button id="clear-board" class="quiet" type="button">↺ Reset sơ đồ</button></div><button id="check-design" class="primary" type="button">Kiểm tra hệ thống →</button></div>
      <p id="builder-status" class="builder-status" aria-live="polite">Thêm component, nối thành luồng dữ liệu rồi kiểm tra thiết kế.</p>
      <div id="builder-feedback" aria-live="polite"></div>
    </section>`;

  const workspace = container.querySelector('#workspace');
  const nodesLayer = container.querySelector('#system-nodes');
  const linesLayer = container.querySelector('#connection-lines');
  const status = container.querySelector('#builder-status');
  const feedback = container.querySelector('#builder-feedback');
  const connectButton = container.querySelector('#connect-mode');

  function renderLines() {
    linesLayer.innerHTML = board.links.map((link) => {
      const from = board.nodes.find((node) => node.id === link.from);
      const to = board.nodes.find((node) => node.id === link.to);
      if (!from || !to) return '';
      return `<line x1="${from.x * 1000}" y1="${from.y * 600}" x2="${to.x * 1000}" y2="${to.y * 600}" marker-end="url(#arrow)"/>`;
    }).join('');
  }

  function renderBoard() {
    nodesLayer.innerHTML = board.nodes.map((node) => {
      const component = COMPONENTS.find((item) => item.type === node.type);
      return `<button class="system-node ${connectionStart === node.id ? 'connect-selected' : ''}" type="button" data-node-id="${node.id}" style="left:${node.x * 100}%;top:${node.y * 100}%" aria-label="${component.label}, kéo để di chuyển">${component.icon}<b>${component.label}</b><small>${node.id}</small></button>`;
    }).join('');
    workspace.querySelector('.workspace-empty').hidden = board.nodes.length > 0;
    container.querySelector('#node-count').textContent = String(board.nodes.length);
    renderLines();
  }

  function say(message, kind = '') {
    status.className = `builder-status ${kind}`;
    status.textContent = message;
  }

  function addComponent(type, position) {
    try {
      board = addNode(board, type, position);
      renderBoard();
      say(`Đã thêm ${labelFor(type)}. Kéo khối hoặc nối bằng lệnh.`, 'success');
    } catch (error) {
      say(error.message, 'error');
    }
  }

  function run(input) {
    const result = runCommand(board, input);
    if (result.ok) {
      board = result.state;
      renderBoard();
      say(result.message, 'success');
    } else {
      say(result.message, 'error');
    }
  }

  container.querySelectorAll('[data-component]').forEach((button) => {
    button.addEventListener('click', () => {
      addComponent(button.dataset.component);
    });
    button.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/component', button.dataset.component);
      event.dataTransfer.effectAllowed = 'copy';
    });
  });

  container.querySelector('#component-search').addEventListener('input', (event) => {
    const query = event.target.value.trim().toLocaleLowerCase('vi');
    container.querySelectorAll('[data-component]').forEach((button) => {
      button.hidden = !button.textContent.toLocaleLowerCase('vi').includes(query);
    });
  });

  workspace.addEventListener('dragover', (event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; });
  workspace.addEventListener('drop', (event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('text/component');
    if (!type) return;
    const rect = workspace.getBoundingClientRect();
    const position = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
    addComponent(type, position);
  });

  workspace.addEventListener('pointerdown', (event) => {
    const element = event.target.closest('[data-node-id]');
    if (!element) return;
    const id = element.dataset.nodeId;
    if (connectMode) {
      if (!connectionStart) {
        connectionStart = id;
        element.classList.add('connect-selected');
        say(`Đã chọn ${id}. Chọn khối đích để nối.`, 'info');
        return;
      }
      const result = runCommand(board, `connect ${connectionStart} ${id}`);
      connectionStart = null;
      connectMode = false;
      connectButton.classList.remove('active');
      connectButton.textContent = '＋ Nối khối';
      if (result.ok) { board = result.state; say(result.message, 'success'); }
      else say(result.message, 'error');
      renderBoard();
      return;
    }
    const node = board.nodes.find((item) => item.id === id);
    if (!node) return;
    drag = { id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: node.x, y: node.y, element };
    element.classList.add('dragging');
    element.setPointerCapture?.(event.pointerId);
  });

  workspace.addEventListener('pointermove', (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rect = workspace.getBoundingClientRect();
    const x = drag.x + (event.clientX - drag.startX) / rect.width;
    const y = drag.y + (event.clientY - drag.startY) / rect.height;
    board = moveNode(board, drag.id, x, y);
    const node = board.nodes.find((item) => item.id === drag.id);
    drag.element.style.left = `${node.x * 100}%`;
    drag.element.style.top = `${node.y * 100}%`;
    renderLines();
  });

  const endDrag = (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.element.classList.remove('dragging');
    drag = null;
  };
  workspace.addEventListener('pointerup', endDrag);
  workspace.addEventListener('pointercancel', endDrag);

  connectButton.addEventListener('click', () => {
    connectMode = !connectMode;
    connectionStart = null;
    connectButton.classList.toggle('active', connectMode);
    connectButton.textContent = connectMode ? 'Chọn khối nguồn…' : '＋ Nối khối';
    say(connectMode ? 'Chọn khối nguồn, sau đó chọn khối đích.' : 'Đã thoát chế độ nối.', 'info');
    renderBoard();
  });

  container.querySelector('#command-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = container.querySelector('#command-input');
    if (!input.value.trim()) return;
    run(input.value);
    input.value = '';
    input.focus();
  });

  container.querySelector('#clear-board').addEventListener('click', () => run('clear'));
  container.querySelector('#builder-hint').addEventListener('click', () => {
    feedback.innerHTML = `<div class="explain"><b>Gợi ý</b><p>${level.hint}</p><p class="command-example">Thử lệnh: <code>add client</code>, <code>add api</code>, <code>connect client api</code></p></div>`;
  });

  container.querySelector('#check-design').addEventListener('click', () => {
    const result = evaluateDesign(board, blueprint);
    if (!result.complete) {
      const missingNodes = result.missingNodes.map(labelFor);
      const missingLinks = result.missingLinks.map(({ from, to }) => `${labelFor(from)} → ${labelFor(to)}`);
      const parts = [];
      if (missingNodes.length) parts.push(`Thiếu component: ${missingNodes.join(', ')}`);
      if (missingLinks.length) parts.push(`Thiếu kết nối: ${missingLinks.join('; ')}`);
      feedback.innerHTML = `<div class="result bad"><b>Chưa đúng luồng dữ liệu</b><p>${parts.join('<br>')}</p><p>${level.hint}</p></div>`;
      say('Hệ thống chưa đáp ứng yêu cầu. Sửa sơ đồ rồi kiểm tra lại.', 'error');
      return;
    }
    if (!succeeded) {
      succeeded = true;
      callbacks.onComplete?.();
    }
    const outcome = simulate(level, level.answer);
    feedback.innerHTML = `<div class="result good"><b>✓ Hệ thống hoạt động — level đã mở khóa</b><div class="result-metrics"><span>Latency<strong>${outcome.stats.latency} ms</strong></span><span>Cost<strong>$${outcome.stats.cost}k</strong></span><span>Availability<strong>${outcome.stats.availability}%</strong></span></div><p>${level.explanation}</p><button id="next-level" class="primary" type="button">${index === 49 ? 'Hoàn tất khóa học' : 'Level tiếp theo'} →</button></div>`;
    say('Đạt yêu cầu. Bạn có thể sửa sơ đồ để thử thêm trade-off.', 'success');
    container.querySelector('#next-level').addEventListener('click', () => callbacks.onNext?.());
  });

  renderBoard();
}