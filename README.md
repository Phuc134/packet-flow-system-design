# Packet Flow

Trò chơi web tiếng Việt về System Design gồm **50 màn trong 10 module**. Mỗi màn là một bài dựng kiến trúc có mục tiêu cụ thể; người chơi phải đặt component và nối đúng luồng dữ liệu mới mở khóa level tiếp theo. Tiến độ lưu trên localStorage.

Lộ trình đi từ yêu cầu, sizing, storage, cache, async, reliability, distributed systems, scaling, security, observability đến 4 bài thiết kế hệ thống và 1 capstone xử lý sự cố.

## Chơi mỗi màn

- Kéo component từ palette vào workspace hoặc click để thêm; kéo node để sắp xếp.
- Bấm **Nối khối**, chọn node nguồn rồi node đích.
- Hoặc gõ lệnh: `add cache`, `connect api cache`, `remove cache-1`, `clear` (hỗ trợ `thêm`, `nối`, `xóa`).
- Bấm **Kiểm tra hệ thống** để xem component/kết nối còn thiếu; dựng đúng kiến trúc mới mở level.

## Chạy local

- `npm install`
- `npm test`
- `npm run build`
- `npm run dev` rồi mở URL Vite

## Deployment

Dockerfile build static bundle rồi phục vụ bằng nginx, expose port 80; tương thích deploy Dockerfile-based.

## Controls & accessibility

Dùng chuột/chạm hoặc keyboard Tab/Enter; layout responsive; có nhãn aria-live cho kết quả, reset yêu cầu xác nhận. Tiến độ chỉ nằm trên thiết bị hiện tại.

## Game skills

Trong quá trình phát triển, agent dùng các skill Phaser Core, Puzzle, Level Design và Game UI/UX từ repo upstream `gamedev-skills/awesome-gamedev-agent-skills`. Skill được gắn trong workspace phục vụ phát triển; image runtime chỉ chứa ứng dụng, còn attribution upstream nằm trong `.agents/skills/NOTICE`.