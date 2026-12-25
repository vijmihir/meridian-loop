'use client';
import dynamic from 'next/dynamic';
import { Nav } from '../../features/home/nav';
import '../../features/shop/shop.css';
import '../../client/src/styles.css';

const Marketplace = dynamic(() => import('../../client/src/App.jsx'), { ssr: false, loading: () => <>
  <Nav at="assistant" />
  <main id="main" tabIndex={-1} data-tone="light"><div className="shop market"><p className="wrap market-wait" role="status">Opening the marketplace…</p></div></main>
</> });
export default function LegacyMarketplace() { return <Marketplace />; }
