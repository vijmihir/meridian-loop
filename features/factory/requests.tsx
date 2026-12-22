'use client';
import type { FactoryRecord, Invitation } from './types';
type Act = (path:string,fields:object,success:string)=>Promise<void>;

function QuoteForm({maker,rfq,act}:{maker:FactoryRecord;rfq:Invitation;act:Act}) {
  return <form onSubmit={async e=>{e.preventDefault(); await act('/rfqs/'+rfq.id+'/quote',Object.fromEntries(new FormData(e.currentTarget)),'Quotation sent.');}}>
    <div className="grid">
    <label>Unit price (US$)<input type="number" min=".01" max="100000" step=".01" required name="unitPrice" defaultValue={rfq.myQuote?.unitPrice || maker.priceRange.to}/></label>
    <label>Minimum order (pieces)<input type="number" min="1" required name="moq" defaultValue={maker.moq}/></label>
    <label>Lead time (days)<input type="number" min="1" max="365" required name="leadTimeDays" defaultValue={maker.leadTimeDays}/></label>
    <label>Sample cost (US$)<input type="number" min="0" step=".01" name="sampleCost" defaultValue={maker.sampleCost}/></label>
    <label>Sample time (days)<input type="number" min="1" max="120" name="sampleDays" defaultValue={maker.sampleDays}/></label>
    <label>Price valid until<input type="date" name="validUntil" defaultValue={rfq.myQuote?.validUntil || new Date(Date.now()+30*86400000).toISOString().slice(0,10)} required/></label>
    </div><label>Commercial terms<select name="incoterm"><option>FOB</option><option>EXW</option><option>CIF</option><option>DAP</option></select></label>
    <label>Quotation note<textarea name="note" maxLength={300}/></label>
    <button type="submit">Send quotation</button></form>;
}
export function Requests({requests,view,maker,act}:{requests:Invitation[];view:'requests'|'quotes';maker:FactoryRecord;act:Act}) {
  const shown = view==='quotes' ? requests.filter(r=>r.myQuote?.status==='quoted') : requests;
  if (!shown.length) return <p>{view==='quotes'?'Your submitted quotations will appear here.':'No invitations yet.'}</p>;
  return <>{shown.map(r=>{
    const slot=r.myQuote, status=slot?.status || 'requested', open=r.status==='open';
    return <article key={r.id} className="panel"><p className="eyebrow">{r.brand.name} · {r.status} / {status}</p>
      <h2>{r.title}</h2><p>{r.quantity.toLocaleString()} pieces · {r.target}{r.deadline && ' · Due '+r.deadline.slice(0,10)}</p>
      {r.detail && <p>{r.detail}</p>}{slot?.note && <p>{slot.note}</p>}
      {slot?.unitPrice != null && status==='quoted' && <p>Quoted US${slot.unitPrice.toFixed(2)} per piece · {slot.leadTimeDays} days</p>}
      {slot?.sampleRequestedAt && <p className="notice">Sample requested {slot.sampleRequestedAt.slice(0,10)}</p>}
      {open && ['requested','clarification'].includes(status) && <><button onClick={()=>act('/rfqs/'+r.id+'/respond',{status:'accepted'},'Invitation accepted.')}>Accept request</button>
      <details><summary>Ask for clarification or decline</summary><form onSubmit={async e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget));await act('/rfqs/'+r.id+'/respond',fields,'Response sent.');}}>
        <label>Response<select name="status"><option value="clarification">Request clarification</option><option value="declined">Decline</option></select></label><label>Message<textarea required name="note" maxLength={300}/></label>
        <button type="submit">Send response</button></form></details></>}
      {open && status==='accepted' && <QuoteForm maker={maker} rfq={r} act={act}/>}
      {open && status==='quoted' && !slot?.sampleRequestedAt && <details><summary>Revise quotation</summary><QuoteForm maker={maker} rfq={r} act={act}/></details>}
    </article>;
  })}</>;
}
