import { notFound } from 'next/navigation';
import { Finder, Results, FactoryProfile } from '../../../../../features/brand/sourcing';
import { Dashboard } from '../../../../../features/brand/dashboard';
import { Profile, Products, Requests } from '../../../../../features/brand/workspace';
export default async function BrandPage({params}:{params:Promise<{section:string[]}>}){
  const {section} = await params;
  const [page,id]=section;
  if(section.length===2 && page==='factories') return <FactoryProfile id={id}/>;
  if(section.length===2 && (page==='requests'||page==='quotes')) return <Requests id={id} quotes={page==='quotes'}/>;
  if(section.length!==1) notFound();
  switch(page){
    case 'dashboard':return <Dashboard/>;
    case 'profile':return <Profile/>;
    case 'find-factory':return <Finder/>;
    case 'matches':return <Results/>;
    case 'compare':return <Results compare/>;
    case 'requests':case 'quotes':return <Requests quotes={page==='quotes'}/>;
    case 'products':return <Products/>;
    default:notFound();
  }
}
