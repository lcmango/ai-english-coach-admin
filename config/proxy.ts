const backend = {
  '/api/': {
    target: process.env.ADMIN_API_TARGET || 'http://127.0.0.1:8000',
    // The backend validates the browser Origin against this Host.
    changeOrigin: false,
  },
};

export default {
  dev: backend,
  test: backend,
  pre: backend,
};
