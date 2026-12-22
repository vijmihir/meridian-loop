'use client';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../../shared/http';
import type { Requirements } from '../../shared/marketplace';

export const write = <T,>(path: string, body: unknown, method='POST') => api<T>(path, { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
export const message = (err: unknown) => err instanceof Error ? err.message : 'Please try again.';
export type Company = {id:string; name:string; about:string; contact:string; sells:string; city:string; country:string};
export type Draft = {text:string; requirements:Requirements; selected:string[]; submissionId:string};
export async function draftKey(){
  const session = await api<{user:{id:string}}>('/session');
  return 'meridian-sourcing:' + session.user.id;
}
export async function readDraft():Promise<Draft|null>{
  const serialized = sessionStorage.getItem(await draftKey());
  return serialized ? JSON.parse(serialized) : null;
}
export async function saveDraft(draft: Draft){ sessionStorage.setItem(await draftKey(),JSON.stringify(draft)); }
export function useLoad<T>(load:()=>Promise<T>){
  const [value,setValue]=useState<T>();
  const [error,setError]=useState('');
  const [revision,bump]=useState(0);
  useEffect(()=>{
    let live=true;
    const refresh = () => load().then(v=>{if(live){setValue(v);setError('');}}).catch(e=>{if(live)setError(message(e));});
    void refresh();
    window.addEventListener('focus',refresh);
    return ()=>{live=false;window.removeEventListener('focus',refresh);};
  },[load,revision]);
  return {value,error,refresh:()=>bump(n=>n+1)};
}
export function State({error,children}:{error:string;children?:ReactNode}){
  return error ? <p role="alert" className="notice">{error}</p> : children ? <>{children}</> : <p role="status">Loading…</p>;
}
