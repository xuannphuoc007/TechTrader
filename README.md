# Price Action — Học đọc giá qua từng cây nến

Bài học tương tác (VI/EN) của **Jimmie – Crypto Odds**: cuộn trang để điều khiển biểu đồ, dừng lại ở các điểm quyết định, chọn cách diễn giải rồi mới xem câu trả lời.

> Đọc vị trí trước, đọc cây nến sau.

## Chạy thử

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # kiểm tra kiểu + kiểm tra dữ liệu + build ra dist/
npm run check      # chỉ chạy kiểm tra dữ liệu nến
```

Đẩy lên nhánh `main` sẽ tự build và đăng lên GitHub Pages (`.github/workflows/pages.yml`).

## Cấu trúc

- `src/data/series.ts`: toàn bộ dữ liệu nến giả lập, cố định nên lần nào mở cũng chạy đúng kịch bản.
- `scripts/check-data.ts`: kiểm tra mọi nến có `low ≤ min(open, close)` và `high ≥ max(open, close)`. Kiểm tra cả việc các nhãn HH/HL/LH/LL, mẫu nến, vùng giá và kịch bản chương 5 đúng như bài giảng mô tả.
- `src/lib/candles.ts`: quy ước của bài:
  - Đỉnh/đáy xoay: 2 nến mỗi bên.
  - Pin bar, engulfing, doji, inside bar: theo quy ước nêu trong bài.
- `src/components/Chart.tsx`: biểu đồ SVG 2D nhìn chính diện, dùng cho mọi chỗ cần đọc giá chính xác.
- `src/three/`: cảnh 3D (Three.js) cho phần hero và cây nến OHLC ở chương 1. Camera trực giao, nến chỉ xoay quanh trục dọc nên nhãn giá luôn khớp tọa độ.
- `src/chapters/`: các chương, gồm Mở bài, chương 1 đến 7 và phần luyện tập ẩn nến.

## Tùy chọn

- `?lang=en` hoặc `?lang=vi`: chọn ngôn ngữ. Có thể đổi bằng nút VI/EN trên thanh đầu trang.
- `?2d`: bắt buộc dùng bản 2D.
- `?reduce`: giảm chuyển động.
- Trang tự chuyển sang 2D khi trình duyệt không có WebGL hoặc máy chạy chậm.
- Chế độ toàn màn hình của biểu đồ hỗ trợ phím ← → ↑ ↓ và Esc.

Nhân vật bò và gấu (src/assets) lấy từ hình minh hoạ được cung cấp cho bài học.

Mọi dữ liệu đều là giả lập. Đây là nội dung giáo dục, không phải lời khuyên đầu tư.
