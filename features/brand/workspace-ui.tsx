import Link from 'next/link';
import type { ReactNode } from 'react';

export function BrandHeading({ title, description, back, children }: {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return <header className="brand-heading">
    <div>
      {back && <Link className="brand-back" href={back.href}><span aria-hidden="true">←</span> {back.label}</Link>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {children && <div className="brand-actions">{children}</div>}
  </header>;
}

export function BrandLoadState({ error, refresh, loading }: {
  error: string;
  refresh: () => void;
  loading?: string;
}) {
  if (error) return <div className="brand-load">
    <p role="alert">{error}</p>
    <button type="button" className="brand-secondary" onClick={refresh}>Try again</button>
  </div>;
  return <p className="brand-load" role="status">{loading}</p>;
}
