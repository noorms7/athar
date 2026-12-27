// The public site (public/site/index.html) is served at "/" and talks to the backend through same-origin proxy paths,
// so cookies work without CORS. API_URL is read at BUILD time (see Dockerfile / docker-compose.yml).
const API = process.env.API_URL || 'http://localhost:4000';
module.exports = {
  poweredByHeader: false,
  async rewrites() {
    return { beforeFiles: [
      { source: '/', destination: '/site/index.html' },
      { source: '/api/:path*', destination: `${API}/api/:path*` },
      { source: '/uploads/:path*', destination: `${API}/uploads/:path*` },
    ] };
  },
};
