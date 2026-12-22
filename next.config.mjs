const config = {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ['pg', 'proper-lockfile', 'express', '@anthropic-ai/sdk'],
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      // One catalogue: the first public addresses lead into the shop.
      { source: '/products', destination: '/shop/products', permanent: false },
      { source: '/products/:slug', destination: '/shop/products/:slug', permanent: false },
    ];
  },
};
export default config;
