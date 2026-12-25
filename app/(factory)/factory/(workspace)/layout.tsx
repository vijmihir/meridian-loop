import type { ReactNode } from 'react';
import { PortalShell } from '../../../../components/portal';
import '../../../../components/desk.css';
import '../../../../components/desk-skin.css';
import '../../../../features/factory/factory.css';
export default function Layout({children}:{children:ReactNode}){return <PortalShell area="factory">{children}</PortalShell>;}
