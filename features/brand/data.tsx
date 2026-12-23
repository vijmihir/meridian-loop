'use client';
import { api, write } from '../../shared/http';
import type { Requirements, Rfq } from '../../shared/marketplace';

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
