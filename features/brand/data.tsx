'use client';
import { useEffect, useState } from 'react';
import { api } from '../../shared/http';
import type { Requirements, Rfq } from '../../shared/marketplace';

export const write = <T,>(path: string, body: unknown, method='POST') => api<T>(path, { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
export const message = (err: unknown) => err instanceof Error ? err.message : 'Please try again.';
export type Company = {id:string; name:string; about:string; contact:string; sells:string; city:string; country:string};
export type Item = {slug:string; brandId:string; name:string; price:number; stock:number; material:string; image?:string; imageAlt?:string};
export const getMe = () => api<{company:Company}>('/me');
export const getRequests = () => api<Rfq[]>('/rfqs');
export const getPublishedProducts = () => api<Item[]>('/products');
export type Draft = {text:string; requirements:Requirements; selected:string[]; submissionId:string; revision:string|null};
export async function readDraft():Promise<Draft|null>{
  const draft = await api<Draft|null>('/me/sourcing-draft');
  if (draft) return draft;
  // An existing per-brand browser draft can be carried forward if the shared slot is empty.
  const session = await api<{user:{id:string}}>('/session');
  const key = 'meridian-sourcing:' + session.user.id;
  const local = sessionStorage.getItem(key);
  if (!local) return null;
  try {
    const imported = await saveDraft({ ...JSON.parse(local), revision:null });
    sessionStorage.removeItem(key);
    return imported;
  } catch (err) {
    const current = await api<Draft|null>('/me/sourcing-draft');
    if (current) return current;
    throw err;
  }
}
export const saveDraft = (draft: Draft) => write<Draft>('/me/sourcing-draft',draft,'PUT');
export function useLoad<T>(load:()=>Promise<T>, interval?:number){
  const [value,setValue]=useState<T>();
  const [error,setError]=useState('');
  const [revision,bump]=useState(0);
  useEffect(()=>{
    let live=true;
    const refresh = () => load().then(v=>{if(live){setValue(v);setError('');}}).catch(e=>{if(live)setError(message(e));});
    void refresh();
    window.addEventListener('focus',refresh);
    const timer=interval ? setInterval(()=>{if(document.visibilityState==='visible')void refresh();},interval) : undefined;
    return ()=>{live=false;clearInterval(timer);window.removeEventListener('focus',refresh);};
  },[load,revision,interval]);
  return {value,error,setValue,refresh:()=>bump(n=>n+1)};
}
