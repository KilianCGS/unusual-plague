import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 2026-12-04: the game art and audio under /public/game have no hash in their names, and by default Next serves them
  // with `Cache-Control: public, max-age=0`, so the browser asked the server again for every animation frame it
  // showed (a 304 each time). One hour keeps those repeats off the network while an updated asset still reaches
  // players within the hour. Deliberately NOT `immutable`: the file names do not change when the art does.
  async headers() {
    return [
      {
        source: "/game/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
    ];
  },
};

export default nextConfig;
