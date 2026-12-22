const config = {
  poweredByHeader: false,
  serverExternalPackages: ['pg', 'proper-lockfile', 'express', '@anthropic-ai/sdk'],
  async redirects() {
    return [{ source: '/index.html', destination: '/', permanent: true }];
  },
};
export default config;
