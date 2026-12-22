import type {ReactNode} from 'react';
import { PortalShell } from '../../../../components/portal';
import '../../../../features/factory/layout.css';
export default function FactoryLayout({children}:{children:ReactNode}) {return <PortalShell area="factory">{children}</PortalShell>;}
