import { Mark, Waiting } from '../../features/shop/parts';

export const Loading = ({ rows = 5 }) => <Waiting shape="rows" count={rows} />;

// A dot and the words that say the same: full for settled, half for under way, a ring for the rest.
export const State = ({ mark, alert, children }) => <span className={alert ? 'state is-alert' : 'state'}><Mark status={mark} /><span>{children}</span></span>;
export const CertState = ({ state, children }) => <State mark={state} alert={['expired', 'not-found', 'rejected'].includes(state)}>{children}</State>;

// Two choices, one of them on.
export const Segment = ({ label, options, value, onChoose }) => (
  <div className="shop-segment" role="group" aria-label={label}><div>
    {options.map(([key, text]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChoose(key)}><span>{text}</span></button>)}
  </div></div>
);
