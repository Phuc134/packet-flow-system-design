# Packet Flow

Trò chơi web tiếng Việt về System Design, gồm **50 màn trong 10 module**. Mỗi màn đặt một tình huống thực tế, lựa chọn trade-off latency/cost/availability và giải thích đáp án. Tiến độ lưu trên localStorage.

Lộ trình đi từ yêu cầu, sizing, storage, cache, async, reliability, distributed systems, scaling, security, observability đến 4 bài thiết kế hệ thống và 1 capstone xử lý sự cố.

## Chạy local

- `npm ci`
- `npm test`
- `npm run build`
- `npm run dev` rồi mở URL Vite

## Deployment

Dockerfile build static bundle rồi phục vụ bằng nginx, expose port 80; tương thích deploy Dockerfile-based.

## Controls & accessibility

Dùng chuột/chạm hoặc keyboard Tab/Enter; layout responsive; có nhãn aria-live cho kết quả, reset yêu cầu xác nhận. Tiến độ chỉ nằm trên thiết bị hiện tại.

## Game skills

Router upstream `gamedev-skills/awesome-gamedev-agent-skills` đã chọn Phaser Core, Puzzle, Level Design, Game UI/UX. Bản sao phù hợp nằm trong `.agents/skills/`; attribution và Apache-2.0 `LICENSE`/`NOTICE` đi kèm. Không đưa router dư thừa vào project.
