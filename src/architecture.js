const componentList = [
  ['client', 'Client / App', '◉'],
  ['cdn', 'CDN', '◌'],
  ['load_balancer', 'Load Balancer', '⇄'],
  ['gateway', 'API Gateway', '◇'],
  ['api', 'API Service', '▣'],
  ['cache', 'Cache', '⚡'],
  ['database', 'Database', '▤'],
  ['read_replica', 'Read Replica', '▥'],
  ['queue', 'Message Queue', '⇢'],
  ['worker', 'Worker', '⚙'],
  ['auth', 'Auth Service', '◈'],
  ['rate_limiter', 'Rate Limiter', '⏱'],
  ['circuit_breaker', 'Circuit Breaker', '⛨'],
  ['object_storage', 'Object Storage', '▧'],
  ['metrics', 'Metrics', '⌁'],
  ['logs', 'Logs', '≋'],
  ['tracing', 'Tracing', '⌘'],
  ['alert', 'Alerting', '⚑'],
  ['sql_database', 'SQL Database', '▥'],
  ['document_db', 'Document Store', '▦'],
  ['index', 'Index', '⌕'],
  ['shard', 'Shard', '◫'],
  ['transaction', 'Transaction', '↻'],
  ['request_coalescer', 'Single-flight', '◷'],
  ['outbox', 'Outbox', '▣'],
  ['idempotency_store', 'Idempotency Store', '♙'],
  ['retry', 'Retry + Jitter', '⟳'],
  ['bulkhead', 'Bulkhead', '▤'],
  ['fallback', 'Fallback', '↩'],
  ['saga', 'Saga Coordinator', '⤳'],
  ['fencing_token', 'Fencing Token', '⌑'],
  ['quorum', 'Quorum', '⊙'],
  ['region', 'Region', '⌖'],
  ['autoscaler', 'Autoscaler', '↕'],
  ['websocket', 'WebSocket Gateway', '⇄'],
  ['kms', 'KMS / Encryption', '⚿'],
  ['backup', 'Backup / Restore', '⧉'],
  ['notification', 'Notification Provider', '✉'],
  ['payment', 'Payment Provider', '¤'],
  ['search', 'Search Index', '⌕'],
  ['transcoder', 'Transcoder Worker', '▶'],
  ['timeout', 'Deadline / Timeout', '⌛'],
];

export const COMPONENTS = componentList.map(([type, label, icon]) => ({ type, label, icon }));
const knownTypes = new Set(COMPONENTS.map(({ type }) => type));
const aliases = new Map([
  ['lb', 'load_balancer'], ['loadbalancer', 'load_balancer'],
  ['db', 'database'], ['sql', 'database'],
  ['replica', 'read_replica'], ['readreplica', 'read_replica'],
  ['message_queue', 'queue'], ['mq', 'queue'],
  ['api_gateway', 'gateway'], ['ratelimit', 'rate_limiter'], ['limiter', 'rate_limiter'],
  ['circuitbreaker', 'circuit_breaker'], ['objectstore', 'object_storage'],
  ['trace', 'tracing'], ['monitoring', 'metrics'],
]);

function normalizeText(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function normalizeComponent(value) {
  const key = normalizeText(value).replace(/[\s-]+/g, '_');
  const type = aliases.get(key) ?? key;
  return knownTypes.has(type) ? type : null;
}

export function createArchitecture() {
  return { nodes: [], links: [] };
}

export function addNode(state, component, position = {}) {
  const type = normalizeComponent(component);
  if (!type) throw new Error(`Không có component "${component}". Chọn một khối trong palette.`);
  let count = state.nodes.filter((node) => node.type === type).length + 1;
  while (state.nodes.some((node) => node.id === `${type}-${count}`)) count++;
  const column = (state.nodes.length % 4);
  const row = Math.floor(state.nodes.length / 4);
  const node = {
    id: `${type}-${count}`,
    type,
    x: Number.isFinite(position.x) ? position.x : 0.14 + column * 0.23,
    y: Number.isFinite(position.y) ? position.y : 0.25 + row * 0.2,
  };
  return { ...state, nodes: [...state.nodes, node] };
}

export function moveNode(state, id, x, y) {
  const node = state.nodes.find((item) => item.id === id);
  if (!node) return state;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  return {
    ...state,
    nodes: state.nodes.map((item) => item.id === id
      ? { ...item, x: clamp(x, 0.06, 0.94), y: clamp(y, 0.08, 0.92) }
      : item),
  };
}

function resolveNode(state, token) {
  const id = state.nodes.find((node) => node.id === token)?.id;
  if (id) return state.nodes.find((node) => node.id === id);
  const type = normalizeComponent(token);
  return type ? state.nodes.find((node) => node.type === type) : null;
}

function connect(state, fromToken, toToken) {
  const from = resolveNode(state, fromToken);
  const to = resolveNode(state, toToken);
  if (!from || !to) throw new Error('Không tìm thấy hai khối. Hãy thêm chúng trước khi nối.');
  if (from.id === to.id) throw new Error('Không thể nối một khối với chính nó.');
  if (state.links.some((link) => link.from === from.id && link.to === to.id)) {
    throw new Error('Đường nối này đã tồn tại.');
  }
  return { ...state, links: [...state.links, { from: from.id, to: to.id }] };
}

export function runCommand(state, input) {
  const normalized = normalizeText(input).replace(/\s+/g, ' ');
  const [verb, ...parts] = normalized.split(' ');
  try {
    if (['add', 'them', 'create'].includes(verb)) {
      const type = normalizeComponent(parts.join(' '));
      if (!type) throw new Error('Không nhận ra component. Thử: add cache');
      const next = addNode(state, type);
      return { ok: true, state: next, message: `Đã thêm ${COMPONENTS.find((item) => item.type === type).label}.` };
    }
    if (['connect', 'noi'].includes(verb)) {
      const endpoints = parts.join(' ').replace(/\s*->\s*/g, ' ').split(' ').filter(Boolean);
      if (endpoints.length !== 2) throw new Error('Cú pháp: connect api cache');
      const next = connect(state, endpoints[0], endpoints[1]);
      return { ok: true, state: next, message: `Đã nối ${endpoints[0]} → ${endpoints[1]}.` };
    }
    if (['remove', 'xoa', 'delete'].includes(verb)) {
      if (parts.length !== 1) throw new Error('Cú pháp: remove api-1');
      const target = parts[0];
      const node = resolveNode(state, target);
      if (!node) throw new Error(`Không tìm thấy khối "${target}".`);
      const nodes = state.nodes.filter((item) => item.id !== node.id);
      const links = state.links.filter((link) => link.from !== node.id && link.to !== node.id);
      return { ok: true, state: { ...state, nodes, links }, message: `Đã xóa ${node.id}.` };
    }
    if (['clear', 'reset', 'lam'].includes(verb) && (verb !== 'lam' || parts.join(' ') === 'moi')) {
      return { ok: true, state: createArchitecture(), message: 'Đã làm mới sơ đồ.' };
    }
    throw new Error('Lệnh chưa hỗ trợ. Dùng add, connect, remove hoặc clear.');
  } catch (error) {
    return { ok: false, state, message: error.message };
  }
}

export function evaluateDesign(state, blueprint) {
  const remaining = new Map();
  for (const type of blueprint.requiredNodes) remaining.set(type, (remaining.get(type) ?? 0) + 1);
  for (const node of state.nodes) {
    if (remaining.has(node.type) && remaining.get(node.type) > 0) remaining.set(node.type, remaining.get(node.type) - 1);
  }
  const missingNodes = [...remaining].flatMap(([type, count]) => Array(count).fill(type));
  const missingLinks = blueprint.requiredLinks.filter(({ from, to }) => !state.links.some((link) => {
    const source = state.nodes.find((node) => node.id === link.from);
    const target = state.nodes.find((node) => node.id === link.to);
    return source?.type === from && target?.type === to;
  }));
  return { complete: missingNodes.length === 0 && missingLinks.length === 0, missingNodes, missingLinks };
}