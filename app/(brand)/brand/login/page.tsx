import '../../../../components/desk.css';
import '../../../../components/desk-skin.css';
import '../../../../features/brand/skin.css';
import { DemoLogin } from '../../../../components/portal';
import { Atelier } from '../../../../features/brand/atelier';
export default function Login(){return <DemoLogin area="brand" aside={<Atelier/>} heading="Welcome back." lead="Enter your brand workspace."/>;}
