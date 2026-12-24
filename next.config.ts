import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Service worker phải luôn lấy bản mới nhất để cập nhật kịp sau mỗi lần deploy
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
      // App Android (TWA, com.daylaptrinh.app) đọc file này để mở web toàn màn hình, không thanh địa chỉ
      { source: "/.well-known/assetlinks.json", headers: [{ key: "Content-Type", value: "application/json" }] },
    ];
  },
};

export default nextConfig;
