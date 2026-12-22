import type { ReactNode } from 'react';
import { figures } from './figures';
import { Footer } from './footer';
import { Header } from './header';
import { Arrow, hands, kitStyles, vars } from './parts';

// The live landing page (client/index.html on main), section by section. The windows are drawn with the kit's own
// markup and played by its scripts, so class names and data attributes must stay as they are.
const Icon = ({ d }: { d: string }) => <svg className="ui-icon" viewBox="0 0 16 16"><path d={d} /></svg>;
const Doc = () => <svg className="ui-icon" viewBox="0 0 16 16"><path d="M4 2.5h5l3 3v8H4z" /><path d="M9 2.5v3h3" /></svg>;
const Avatar = ({ who, tone, note }: { who: string; tone: number; note?: boolean }) => <span className={'ui-avatar' + (note ? ' ui-note__av' : '')} data-tone={tone}>{who}</span>;
const Agent = ({ as }: { as?: string }) => <span className={'ui-agent' + (as ? ' ' + as : '')} aria-hidden="true" />;
const Src = ({ children }: { children: ReactNode }) => <span className="ui-chat__src"><Doc />{children}</span>;
const Said = ({ children, first }: { children: ReactNode; first?: boolean }) => <div className="ui-msg ui-msg--me" data-chat-q={first ? '' : undefined}><span className="ui-msg__text">{children}</span></div>;
const Reply = ({ children, typing, sources }: { children: ReactNode; typing?: boolean; sources: string[] }) => <div className="ui-msg ui-msg--bot" data-chat-a="">
  <Agent as="ui-msg__av" /><span className="ui-msg__col">{typing && <span className="ui-chat__typing" aria-hidden="true"><i /><i /><i /></span>}
    <span className="ui-chat__answer">{children}</span><span className="ui-chat__srcs">{sources.map(s => <Src key={s}>{s}</Src>)}</span></span></div>;
const Chat = ({ title, children }: { title: string; children: ReactNode }) => <div className="ui ui-panel ui-chat" data-ui="chat">
  <div className="ui-head"><Agent /><div className="ui-title">{title}</div><span className="ui-chat__online">Online</span><span className="ui-spacer" /></div>
  <div className="ui-chat__body">{children}</div>
  <div className="ui-chat__input"><span className="ui-chat__ph">Ask a follow-up</span><span className="ui-chat__send" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></span></div>
</div>;

type Line = [who: string, tone: number, name: string, sub: string, status: string, runs: string, state?: 'done' | 'you'];
function Window({ path, columns, rows, status, side }: { path: [string, string]; columns: string[]; rows: Line[]; status: [string, string, string]; side: ReactNode }) {
  return <div className="ui ui-panel ui-win" data-ui="window" data-open={status[0]} data-work={status[1]} data-done={status[2]}>
    <div className="ui-win__bar">
      <span className="ui-dots" aria-hidden="true"><i /><i /><i /></span>
      <span className="ui-win__crumb">{path[0]} <i>/</i> <b>{path[1]}</b></span><span className="ui-spacer" />
      <span className="ui-win__search" aria-hidden="true"><svg className="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg><span className="ui-win__ph">Filter</span><span className="ui-kbd">/</span></span>
    </div>
    <div className="ui-win__body">
      <nav className="ui-win__side" aria-hidden="true">{side}</nav>
      <div className="ui-win__main">
        <div className="ui-win__cols" aria-hidden="true">{columns.map(c => <span key={c}>{c}</span>)}</div>
        <ul className="ui-win__rows">{rows.map(([who, tone, name, sub, st, runs, state]) => <li className="ui-win__row" data-row="" key={name}>
          <Avatar who={who} tone={tone} /><span className="ui-win__who">{name}</span><span className="ui-win__sub">{sub}</span>
          <span className={'ui-win__st' + (state ? ' is-' + state : '')} data-st="">{st}</span><span className="ui-win__age">{runs}</span></li>)}</ul>
      </div>
    </div>
  </div>;
}
const Side = ({ icon, count, on, children }: { icon: ReactNode; count: number; on?: boolean; children: ReactNode }) => <span className={'ui-win__nav' + (on ? ' is-on' : '')}>{icon}{children}<em>{count}</em></span>;
const Tag = ({ children }: { children: ReactNode }) => <span className="ui-win__nav"><span className="ui-win__hash">#</span>{children}</span>;

// Six of these meet the brief below. Ask the assistant the same thing and it names the same six.
const matches: Line[] = [
  ['KO', 1, 'Kaveri Organic Knits', 'T-shirts, Tirupur', 'Checking', '300'],
  ['SH', 3, 'Sanganer Handblock', 'Shirts, Jaipur', 'Checking', '100'],
  ['KH', 4, 'Kannur Handloom', 'Kurtas, Kannur', 'Checking', '150'],
  ['MF', 2, 'Mekong Fair Apparel', 'T-shirts, Phnom Penh', 'Meets all', '500', 'done'],
  ['RR', 5, 'Red River Knitting', 'Polos, Nam Dinh', 'Runs too big', '1,500', 'you'],
  ['KG', 4, 'Karur GreenWeave', 'Woven shirts, Karur', 'Meets all', '500', 'done'],
  ['NG', 3, 'Narayanganj Green Knit', 'Hoodies, Narayanganj', 'Runs too big', '3,000', 'you'],
  ['AI', 1, 'Ahmedabad Indigo Works', 'Denim shirts, Ahmedabad', 'Meets all', '400', 'done'],
  ['DP', 2, 'Deccan Performance', 'Activewear, Bengaluru', 'No GOTS', '500', 'you'],
];
const requests: Line[] = [
  ['CG', 1, 'Common Ground Basics', 'Organic cotton crew tees', 'New', '5,000'],
  ['KE', 3, 'Kinetic Earth', 'Recycled running tee and shorts', 'New', '3,000'],
  ['IR', 4, 'Indigo Roots', 'Hemp and organic cotton jeans', 'Matched', '2,500', 'done'],
  ['KK', 2, 'Kibo Kids', 'GOTS kids T-shirts', 'Matched', '2,000', 'done'],
  ['LS', 5, 'Little Sprout', 'Organic bodysuit three-pack', 'Matched', '1,500', 'done'],
  ['TS', 1, 'Tidepool Swim', 'Recycled nylon swimwear', 'Matched', '1,200', 'done'],
  ['KB', 3, 'Kumo Basics', 'Waste cotton heavyweight tee', 'Matched', '1,000', 'done'],
  ['NL', 4, 'Northloom', 'Recycled wool sweaters', 'Matched', '600', 'done'],
  ['AO', 2, 'Atelier Ondo', 'Linen midi dresses', 'Matched', '300', 'done'],
];
const brief: [string, boolean][] = [['Organic cotton T-shirts', true], ['About 500 units', true], ['GOTS certified', false], ['Made in India', false], ['Within 40 days', false]];
const questions: [string, ReactNode][] = [
  ['What does the assistant cost?', 'Nothing at this stage. There is no account to make and no fee to list a company.'],
  ['Where does the assistant get its answers?', 'Only from company profiles on Meridian Loop: materials, run sizes, lead times and certificates, each cited.'],
  ['What does the assistant do when no manufacturer fits?', 'It says so, shows the closest manufacturers and names the requirement each one misses.'],
  ['Where did Meridian Loop start?', <>With <a className="link" href="https://srishtipal86.wixsite.com/sustainableindia" rel="noopener">Sustainable India</a>, which set out in 2019 to be the bridge between manufacturers and designers.</>],
];

const Step = ({ n, title, text, width, loop, children }: { n: number; title: string; text: string; width: number; loop?: boolean; children: ReactNode }) => <article className="card card--row card--open span-4">
  <span className="step-num">{n}</span><h3>{title}</h3><p>{text}</p>
  <div className="panel"><div className="stage stage--fade-b">
    <div className="at-rise fit" style={vars({ '--fit-max': width + 'px', '--ax': 'max(24px, 50% - ' + width / 2 + 'px)', '--ay': '40px', '--ay-sm': '16px' })} data-ui-loop={loop ? '' : undefined}>{children}</div></div></div>
</article>;
const Rows = ({ rows, place }: { rows: { name: string; note?: string; value: string }[]; place?: string }) => <ul className={'rows' + (place ? ' ' + place : '')}>
  {rows.map(row => <li key={row.name}><span className="rows__name">{row.name}{row.note && <small>{row.note}</small>}</span><span className="rows__value">{row.value}</span></li>)}</ul>;

export function Landing() {
  const { makers, brands, countries, smallestRun, largestRun, brandsAsking, requests: open, byCountry, byCertificate } = figures, half = Math.ceil(byCertificate.length / 2);
  return <>
    {kitStyles(['window', 'chat', 'checklist', 'notify'].map(part => 'ui/' + part + '/fragment'))}
    <Header at="home" />
    <main id="top" className="landing">
      <section className="hero hero--product" data-enter="" aria-labelledby="hero-h">
        <div className="wrap"><div className="hero-text hero__in">
          <div className="hero__head">
            <div>
              <h1 id="hero-h">Sourcing assistant for clothing brands</h1>
              <p className="hero__lead">Describe the garment, the run size and the certificate you need. It searches {makers} manufacturers in {countries} Asian countries and marks which meet each requirement.</p>
            </div>
            <div className="btn-row">
              <a className="btn btn--primary" href="/app.html">Ask the assistant<Arrow /></a>
              <a className="btn btn--secondary" href="/app.html#/directory">Browse the directory</a>
            </div>
          </div>
          <div className="hero__stage">
            <div className="ui app" role="img" aria-label="The assistant: manufacturers listed beside a conversation that asks for organic cotton clothing" data-ui-pause-host="">
              <div className="app__pane app__pane--list">
                <Window path={['Matches', 'Organic cotton clothing']} columns={['Manufacturer', 'Makes', 'Brief', 'Runs']} rows={matches} status={['Checking', 'Checking', 'Meets all']} side={<>
                  <Side on count={6} icon={<Icon d="m3.5 8.4 2.8 2.8 6.2-6.4" />}>Matches</Side>
                  <Side count={2} icon={<Icon d="M4 2.5h8v11l-4-2.5-4 2.5z" />}>Shortlist</Side>
                  <Side count={brands} icon={<svg className="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" /><path d="M2.5 8h11" /></svg>}>Brands</Side>
                  <span className="ui-win__label">Countries</span><Tag>India</Tag><Tag>Cambodia</Tag></>} />
              </div>
              <div className="app__pane app__pane--open" data-ui-loop="">
                <Chat title="Meridian Loop assistant">
                  <div className="ui-chat__day">Brief from a brand in Hong Kong</div>
                  <Said first>Organic cotton clothing, about 500 units, GOTS, India or Cambodia</Said>
                  <Reply sources={['Kaveri: certificates', 'Kaveri: runs and lead time']}>Six meet every requirement. <b>Kaveri Organic Knits</b> in Tirupur takes runs from 300 and ships in 35 days.</Reply>
                  <Said>Compare the top three</Said>
                </Chat>
              </div>
            </div>
          </div>
        </div></div>
      </section>

      <section className="section" id="how" style={vars({ '--hm': '2' })} aria-labelledby="how-h">
        <div className="wrap">
          <div className="section-head"><h2 id="how-h">Find a manufacturer in 3 steps. <span className="muted">Every answer names the profile lines it used.</span></h2></div>
          <div className="grid">
            <Step n={1} loop width={340} title="Describe the clothing you need" text="Fibre, run size, certificate and country, in the words you would use with a sourcing agent.">
              <Chat title="Assistant"><Said first>Low-water denim in Bangladesh</Said><Reply typing sources={['Padma: materials']}><b>Padma Green Denim</b> in Gazipur takes runs from 800, in 50 days.</Reply></Chat>
            </Step>
            <Step n={2} width={340} title="Narrow it down with the assistant" text="Add a country or a lead time; the brief keeps what you said before.">
              <div className="ui ui-panel ui-checks" data-ui="checklist">
                <div className="ui-checks__head"><div className="ui-title">Your brief</div><span className="ui-spacer" /><div className="ui-meta" data-checks-count="">2 of 5</div></div>
                <div className="ui-checks__bar"><i data-checks-bar="" style={vars({ '--k': '0.4' })} /></div>
                <ul className="ui-checks__list">{brief.map(([label, done]) => <li key={label} className={'ui-check' + (done ? ' is-done' : '')}><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">{label}</span></li>)}</ul>
              </div>
            </Step>
            <Step n={3} width={360} title="Contact the manufacturer" text="Each profile names its contact and opens an email with the subject filled in.">
              <div className="ui ui-notify" data-ui="notify"><ul className="ui-notify__list" data-notify-list="">
                <li className="ui-note"><Agent as="ui-note__av" /><span className="ui-note__text"><span className="ui-note__title">Enquiry ready for Kaveri<time>now</time></span><span className="ui-note__body">To the sales contact, subject filled in</span></span><span className="ui-btn ui-btn--sm ui-note__btn">Send</span></li>
                <li className="ui-note"><Avatar note who="SH" tone={3} /><span className="ui-note__text"><span className="ui-note__title">Saved to your shortlist<time>2m</time></span><span className="ui-note__body">Sanganer Handblock, Jaipur</span></span></li>
                <li className="ui-note"><span className="ui-note__ico"><svg className="ui-icon" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.5" /></svg></span><span className="ui-note__text"><span className="ui-note__title">Certificate runs out in January<time>4m</time></span><span className="ui-note__body">OEKO-TEX at Karur GreenWeave</span></span></li>
              </ul></div>
            </Step>
          </div>
        </div>
      </section>

      <section className="section" id="makers" aria-labelledby="makers-h">
        <div className="wrap"><div className="grid">
          <div className="span-5 stack-6">
            <div className="section-head"><h2 id="makers-h">{makers} manufacturers in {countries} countries</h2><p>Knitters, weavers, denim mills and tailors, taking runs from {smallestRun} pieces to {largestRun}.</p></div>
            <Rows rows={byCountry} />
            <p><a className="link" href="/app.html#/directory">See all {makers} on a map</a></p>
          </div>
          <div className="frame frame--photo frame--fill span-6 start-7"><img className="frame__img" src="/editorial/dye-works.jpg" alt="A dyer in a straw hat hanging rows of dyed cotton and silk yarn to dry" data-source="library" data-subject="yarn drying at a dye works" style={{ objectPosition: '70% 50%' }} /></div>
        </div></div>
      </section>

      <section className="section ground-surface" id="certificates" style={vars({ '--hm': '2' })} data-moment="iris-opens" data-moment-opts='{"from": "base"}' aria-labelledby="cert-h">
        <div className="wrap">
          <div className="section-head"><h2 id="cert-h">Certificates with issuer and expiry. <span className="muted">The assistant flags any that run out within four months.</span></h2></div>
          <div className="grid"><Rows place="span-6" rows={byCertificate.slice(0, half)} /><Rows place="span-6 start-7" rows={byCertificate.slice(half)} /></div>
          <p className="t-small">Certificates are listed as each company gives them. Check the certificate number with the issuer before you place an order.</p>
        </div>
      </section>

      <section className="section ground-surface" id="brands" aria-labelledby="brands-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5"><h2 id="brands-h">{brandsAsking} brands with open requests</h2></div>
            <div className="span-6 start-7 stack-4">
              <p>For manufacturers: say what you make, and the assistant lists the brands asking for it, with quantities and target prices.</p>
              <p><a className="link" href="/app.html?role=maker">Find brands for your factory</a></p>
            </div>
          </div>
          <div className="ui app app--one fill" role="img" aria-label="Open requests from brands, newest first, with the number of units each wants" data-ui-pause-host="">
            <div className="app__pane" data-ui-loop="">
              <Window path={['Brands', 'Open requests']} columns={['Brand', 'Looking for', 'Status', 'Units']} rows={requests} status={['New', 'Matching', 'Matched']} side={<>
                <Side on count={open} icon={<svg className="ui-icon" viewBox="0 0 16 16"><path d="M2.5 9h3l1 1.5h3l1-1.5h3" /><path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z" /></svg>}>Open</Side>
                <Side count={7} icon={<Icon d="m3.5 8.4 2.8 2.8 6.2-6.4" />}>Matched</Side>
                <span className="ui-win__label">Products</span><Tag>Basics</Tag><Tag>Activewear</Tag><Tag>Denim</Tag></>} />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-h">
        <div className="wrap"><div className="grid">
          <div className="span-6 stack-6">
            <div className="section-head"><h2 id="faq-h">Questions about the assistant</h2></div>
            <div className="faq">{questions.map(([question, answer]) => <div className="faq__item" key={question}><h3>{question}</h3><p>{answer}</p></div>)}</div>
          </div>
          <div className="frame frame--photo frame--split span-6 start-7"><img className="frame__img" src={hands(1280)} alt="A weaver's hands drawing red threads across the fingers at a loom" data-source="library" data-subject="hand weaving" style={{ objectPosition: '60% 50%' }} /></div>
        </div></div>
      </section>
    </main>
    <Footer home credits={<details className="credits"><summary>Photographs via Wikimedia Commons</summary><p>Dyed yarn drying by Sopyaylynn (CC BY-SA 4.0); cloth rolls by Samanthafara (CC BY-SA 4.0); yarn cones by Emilymaayy (CC BY-SA 4.0); hands and threads by Alberto Buscató Vázquez (CC BY-SA 4.0).</p></details>} />
    <nav className="actionbar" aria-label="Quick actions"><a className="btn btn--primary" href="/app.html">Ask the assistant</a></nav>
  </>;
}
