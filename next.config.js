/** @type {import('next').NextConfig} */
// All symbolic math runs in the FastAPI app (backend/), deployed on Vercel as a
// Python serverless function (api/index.py). The browser always calls /api/py/*;
// in development we proxy that to a local uvicorn on port 8000.
const isDev = process.env.NODE_ENV === "development";
const devApi = process.env.DEV_API_URL || "http://127.0.0.1:8000";

const nextConfig = {
  rewrites: async () => [
    {
      source: "/api/py/:path*",
      destination: isDev ? `${devApi}/api/py/:path*` : "/api/",
    },
  ],
};

module.exports = nextConfig;
