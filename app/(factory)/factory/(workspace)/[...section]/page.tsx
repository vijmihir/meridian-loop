import { notFound } from 'next/navigation';
import { Dashboard } from '../../../../../features/factory/dashboard';
import { Requests } from '../../../../../features/factory/requests';
import { Certificates, MyPage, Profile, Sites } from '../../../../../features/factory/workspace';
export default async function FactoryPage({params}:{params:Promise<{section:string[]}>}){
  const {section} = await params;
  const [page,id]=section;
  if(section.length===2 && (page==='requests'||page==='quotes')) return <Requests id={id} quotes={page==='quotes'}/>;
  if(section.length!==1) notFound();
  switch(page){
    case 'dashboard':return <Dashboard/>;
    case 'requests':case 'quotes':return <Requests quotes={page==='quotes'}/>;
    case 'sites':return <Sites/>;
    case 'certificates':return <Certificates/>;
    case 'my-page':return <MyPage/>;
    case 'profile':return <Profile/>;
    default:notFound();
  }
}
