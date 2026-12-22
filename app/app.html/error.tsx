'use client';
export default function MarketplaceError({ reset }: { reset: () => void }) {
  return <main><h1>The marketplace could not open</h1><button onClick={() => { sessionStorage.removeItem('ml-chat'); reset(); }}>Try again</button> <a href="/">Return home</a></main>;
}
