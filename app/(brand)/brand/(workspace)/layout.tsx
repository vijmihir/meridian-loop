import type { ReactNode } from 'react';
import { PortalShell } from '../../../../components/portal';
import '../../../../components/desk.css';
import '../../../../features/brand/brand.css';
import '../../../../components/desk-skin.css';
import '../../../../features/brand/skin.css';
export default function Layout({children}:{children:ReactNode}){return <PortalShell area="brand">{children}</PortalShell>;}
