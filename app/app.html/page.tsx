'use client';
import dynamic from 'next/dynamic';
import '../../client/src/styles.css';

const Marketplace = dynamic(() => import('../../client/src/App.jsx'), { ssr: false, loading: () => <p role="status">Opening the marketplace…</p> });
export default function LegacyMarketplace() {
  return <><aside className="legacy-demo">Demo marketplace · Companies, certificate checks and messages are fictional. <a href="/">Portal home</a></aside><Marketplace /></>;
}
