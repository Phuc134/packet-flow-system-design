const blueprint = (goal, requiredNodes, links) => ({
  goal,
  requiredNodes,
  requiredLinks: links.map(([from, to]) => ({ from, to })),
});

export const BLUEPRINTS = [
  [
    blueprint('Dựng request path tối thiểu từ người dùng tới nơi lưu đơn hàng.', ['client', 'api', 'database'], [['client', 'api'], ['api', 'database']]),
    blueprint('Chịu được traffic peak bằng cách đặt lớp phân phối trước các API instance.', ['client', 'load_balancer', 'api', 'database'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'database']]),
    blueprint('Giảm latency đọc catalog nhưng vẫn có đường về nguồn dữ liệu.', ['client', 'api', 'cache', 'database'], [['client', 'api'], ['api', 'cache'], ['cache', 'database']]),
    blueprint('Bỏ single point of failure ở tầng đọc: giữ primary và thêm replica.', ['client', 'load_balancer', 'api', 'database', 'read_replica'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'database'], ['api', 'read_replica']]),
    blueprint('Giữ API stateless, cân bằng traffic và dùng cache chung cho session/data.', ['client', 'load_balancer', 'api', 'cache', 'database'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'cache'], ['cache', 'database']]),
  ],
  [
    blueprint('Thiết kế access path quan hệ: API đọc/ghi vào SQL database.', ['client', 'api', 'sql_database'], [['client', 'api'], ['api', 'sql_database']]),
    blueprint('Thêm index cho truy vấn cụ thể thay vì quét toàn bộ bảng.', ['client', 'api', 'sql_database', 'index'], [['client', 'api'], ['api', 'sql_database'], ['sql_database', 'index']]),
    blueprint('Đặt transaction boundary giữa nghiệp vụ chuyển tiền và dữ liệu SQL.', ['client', 'api', 'transaction', 'sql_database'], [['client', 'api'], ['api', 'transaction'], ['transaction', 'sql_database']]),
    blueprint('Tách luồng ghi primary khỏi luồng đọc replica có thể trễ.', ['client', 'api', 'sql_database', 'read_replica'], [['client', 'api'], ['api', 'sql_database'], ['api', 'read_replica']]),
    blueprint('Phân vùng dữ liệu trước khi ghi vào các shard.', ['client', 'api', 'shard', 'sql_database'], [['client', 'api'], ['api', 'shard'], ['shard', 'sql_database']]),
  ],
  [
    blueprint('Đưa cache-aside vào giữa API và database, có đường fallback về nguồn.', ['client', 'api', 'cache', 'database'], [['client', 'api'], ['api', 'cache'], ['cache', 'database']]),
    blueprint('Tách cache read khỏi replica để giảm tải primary.', ['client', 'api', 'cache', 'database', 'read_replica'], [['client', 'api'], ['api', 'cache'], ['cache', 'database'], ['api', 'read_replica']]),
    blueprint('Gộp các cache miss đồng thời bằng single-flight trước khi gọi origin.', ['client', 'api', 'request_coalescer', 'cache', 'database'], [['client', 'api'], ['api', 'request_coalescer'], ['request_coalescer', 'cache'], ['cache', 'database']]),
    blueprint('Phục vụ asset tĩnh từ CDN ở gần người dùng, không kéo database ra edge.', ['client', 'cdn', 'api'], [['client', 'cdn'], ['cdn', 'api']]),
    blueprint('Ghép CDN, load balancer và cache cho luồng đọc sản phẩm quy mô lớn.', ['client', 'cdn', 'load_balancer', 'api', 'cache', 'database'], [['client', 'cdn'], ['cdn', 'load_balancer'], ['load_balancer', 'api'], ['api', 'cache'], ['cache', 'database']]),
  ],
  [
    blueprint('Tách gửi email khỏi request: API enqueue, worker giao tới provider.', ['client', 'api', 'queue', 'worker', 'notification'], [['client', 'api'], ['api', 'queue'], ['queue', 'worker'], ['worker', 'notification']]),
    blueprint('Đặt queue làm bộ đệm để producer không ép consumer xử lý đồng bộ.', ['client', 'api', 'queue', 'worker', 'database'], [['client', 'api'], ['api', 'queue'], ['queue', 'worker'], ['worker', 'database']]),
    blueprint('Autoscale worker theo backlog nhưng vẫn giới hạn concurrency.', ['client', 'api', 'queue', 'worker', 'autoscaler', 'database'], [['client', 'api'], ['api', 'queue'], ['queue', 'worker'], ['queue', 'autoscaler'], ['autoscaler', 'worker'], ['worker', 'database']]),
    blueprint('Ghi idempotency key trước khi gọi payment provider để retry không charge trùng.', ['client', 'api', 'idempotency_store', 'payment'], [['client', 'api'], ['api', 'idempotency_store'], ['api', 'payment']]),
    blueprint('Ghi outbox cùng transaction rồi phát event qua queue tới worker.', ['client', 'api', 'sql_database', 'outbox', 'queue', 'worker'], [['client', 'api'], ['api', 'sql_database'], ['api', 'outbox'], ['outbox', 'queue'], ['queue', 'worker']]),
  ],
  [
    blueprint('Đặt timeout theo deadline giữa API và dependency chậm.', ['client', 'api', 'timeout', 'database'], [['client', 'api'], ['api', 'timeout'], ['timeout', 'database']]),
    blueprint('Retry lỗi tạm thời bằng backoff/jitter trước khi chạm database.', ['client', 'api', 'retry', 'database'], [['client', 'api'], ['api', 'retry'], ['retry', 'database']]),
    blueprint('Dùng circuit breaker để cô lập dependency đang lỗi.', ['client', 'api', 'circuit_breaker', 'database'], [['client', 'api'], ['api', 'circuit_breaker'], ['circuit_breaker', 'database']]),
    blueprint('Cô lập export khỏi checkout bằng bulkhead và worker riêng.', ['client', 'api', 'bulkhead', 'worker', 'database'], [['client', 'api'], ['api', 'bulkhead'], ['bulkhead', 'worker'], ['worker', 'database']]),
    blueprint('Giữ trang chính hoạt động bằng fallback khi recommendation/database phụ lỗi.', ['client', 'api', 'fallback', 'database'], [['client', 'api'], ['api', 'fallback'], ['fallback', 'database']]),
  ],
  [
    blueprint('Phân luồng read-after-write tới primary và dữ liệu chấp nhận trễ tới replica.', ['client', 'api', 'sql_database', 'read_replica'], [['client', 'api'], ['api', 'sql_database'], ['api', 'read_replica']]),
    blueprint('Đặt quorum trước các replica để biểu diễn ngưỡng đọc/ghi khi có partition.', ['client', 'api', 'quorum', 'read_replica', 'sql_database'], [['client', 'api'], ['api', 'quorum'], ['quorum', 'read_replica'], ['quorum', 'sql_database']]),
    blueprint('Điều phối saga: lưu trạng thái workflow rồi chạy bước async có compensation.', ['client', 'api', 'saga', 'queue', 'worker', 'payment'], [['client', 'api'], ['api', 'saga'], ['saga', 'queue'], ['queue', 'worker'], ['worker', 'payment']]),
    blueprint('Gắn fencing token để storage từ chối writer cũ sau khi lease hết hạn.', ['client', 'api', 'fencing_token', 'sql_database'], [['client', 'api'], ['api', 'fencing_token'], ['fencing_token', 'sql_database']]),
    blueprint('Định tuyến request qua region trước khi tới API và dữ liệu của vùng đó.', ['client', 'region', 'api', 'database'], [['client', 'region'], ['region', 'api'], ['api', 'database']]),
  ],
  [
    blueprint('Cân bằng request qua nhiều API instance trước khi chạm database.', ['client', 'load_balancer', 'api', 'database'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'database']]),
    blueprint('Scale theo saturation: metrics báo autoscaler tăng API capacity.', ['client', 'load_balancer', 'api', 'database', 'metrics', 'autoscaler'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'database'], ['api', 'metrics'], ['metrics', 'autoscaler'], ['autoscaler', 'api']]),
    blueprint('Tách truy vấn search khỏi nguồn giao dịch nhưng vẫn giữ API làm entry point.', ['client', 'load_balancer', 'api', 'search', 'database'], [['client', 'load_balancer'], ['load_balancer', 'api'], ['api', 'search'], ['api', 'database']]),
    blueprint('Đẩy fan-out follower sang queue và worker, không ghi đồng bộ trong request.', ['client', 'api', 'queue', 'worker', 'database', 'bulkhead'], [['client', 'api'], ['api', 'queue'], ['queue', 'worker'], ['worker', 'database'], ['api', 'bulkhead']]),
    blueprint('Dùng gateway WebSocket cho push realtime, API lưu lịch sử bền vững.', ['client', 'websocket', 'api', 'sql_database'], [['client', 'websocket'], ['websocket', 'api'], ['api', 'sql_database']]),
  ],
  [
    blueprint('Tách authentication khỏi authorization; gateway và auth đứng trước API.', ['client', 'gateway', 'auth', 'api', 'database'], [['client', 'gateway'], ['gateway', 'auth'], ['auth', 'api'], ['api', 'database']]),
    blueprint('Bảo vệ resource theo danh tính: auth kiểm quyền trước khi API truy vấn dữ liệu.', ['client', 'gateway', 'auth', 'api'], [['client', 'gateway'], ['gateway', 'auth'], ['auth', 'api']]),
    blueprint('Đưa khóa mã hóa/KMS vào đường lưu dữ liệu, không hardcode secret trong service.', ['client', 'api', 'kms', 'sql_database'], [['client', 'api'], ['api', 'kms'], ['kms', 'sql_database']]),
    blueprint('Áp rate limit theo tenant tại gateway trước khi request vào API.', ['client', 'gateway', 'rate_limiter', 'api'], [['client', 'gateway'], ['gateway', 'rate_limiter'], ['rate_limiter', 'api']]),
    blueprint('Mã hóa dữ liệu và tạo backup có thể restore, quan sát được trạng thái.', ['client', 'api', 'kms', 'sql_database', 'backup'], [['client', 'api'], ['api', 'kms'], ['kms', 'sql_database'], ['sql_database', 'backup']]),
  ],
  [
    blueprint('Gắn log có context vào request path để điều tra sự cố.', ['client', 'api', 'database', 'logs'], [['client', 'api'], ['api', 'database'], ['api', 'logs']]),
    blueprint('Thu metrics và distributed tracing từ service để thấy latency từng hop.', ['api', 'metrics', 'tracing', 'alert'], [['api', 'metrics'], ['api', 'tracing'], ['metrics', 'alert']]),
    blueprint('Đưa metric SLO tới alert burn-rate thay vì alert mọi CPU spike.', ['api', 'metrics', 'alert'], [['api', 'metrics'], ['metrics', 'alert']]),
    blueprint('Kết hợp logs, metrics, traces quanh cùng request và dependency database.', ['client', 'api', 'sql_database', 'logs', 'metrics', 'tracing'], [['client', 'api'], ['api', 'sql_database'], ['api', 'logs'], ['api', 'metrics'], ['api', 'tracing']]),
    blueprint('Theo dõi database backup và phát cảnh báo nếu restore/SLO không đạt.', ['sql_database', 'backup', 'metrics', 'alert'], [['sql_database', 'backup'], ['sql_database', 'metrics'], ['metrics', 'alert']]),
  ],
  [
    blueprint('URL shortener: cache redirect nóng, giữ database là nguồn dữ liệu.', ['client', 'cdn', 'api', 'cache', 'database'], [['client', 'cdn'], ['cdn', 'api'], ['api', 'cache'], ['cache', 'database']]),
    blueprint('Notification: queue, worker và provider có thể retry độc lập.', ['client', 'api', 'queue', 'worker', 'notification'], [['client', 'api'], ['api', 'queue'], ['queue', 'worker'], ['worker', 'notification']]),
    blueprint('Chat: WebSocket cho kết nối realtime, database lưu lịch sử room.', ['client', 'websocket', 'api', 'sql_database'], [['client', 'websocket'], ['websocket', 'api'], ['api', 'sql_database']]),
    blueprint('Media: upload vào object storage, xử lý encode async bằng worker.', ['client', 'api', 'object_storage', 'queue', 'worker', 'transcoder'], [['client', 'api'], ['api', 'object_storage'], ['api', 'queue'], ['queue', 'worker'], ['worker', 'transcoder'], ['transcoder', 'object_storage']]),
    blueprint('Capstone sale 10x: giữ critical path, cache, async workers, auth và observability.', ['client', 'cdn', 'load_balancer', 'gateway', 'auth', 'rate_limiter', 'api', 'cache', 'sql_database', 'queue', 'worker', 'metrics', 'tracing', 'alert'], [['client', 'cdn'], ['cdn', 'load_balancer'], ['load_balancer', 'gateway'], ['gateway', 'auth'], ['auth', 'rate_limiter'], ['rate_limiter', 'api'], ['api', 'cache'], ['cache', 'sql_database'], ['api', 'queue'], ['queue', 'worker'], ['api', 'metrics'], ['api', 'tracing'], ['metrics', 'alert']]),
  ],
];

export function blueprintFor(moduleIndex, lessonIndex) {
  return BLUEPRINTS[moduleIndex]?.[lessonIndex] ?? null;
}