import Link from 'next/link';
import '../../features/shop/shop.css';
export default function PublicLayout({children}:{children:React.ReactNode}) {
  return <div className="public-site"><header className="public-mast"><Link href="/">Meridian Loop</Link>
    <nav aria-label="Public navigation"><Link href="/brands">Brands</Link><Link href="/factories">Factories</Link><Link href="/shop">Shop</Link><Link href="/app.html">Marketplace</Link></nav></header>
    <main>{children}</main><footer className="public-links"><small>Meridian Loop · Demo marketplace</small><Link href="/staff">Staff review</Link></footer></div>;
}
