import type { CSSProperties } from 'react';

// The kit's sheets, served from public/kit as they are. React keeps them in this order, after the bundled CSS.
export const kitStyles = (names: string[]) => names.map(name => <link key={name} rel="stylesheet" href={'/kit/' + name + '.css'} precedence="kit" />);
export const vars = (values: Record<`--${string}`, string>) => values as CSSProperties;
export const Mark = () => <span className="mark" data-mark="dots" aria-hidden="true" />;
export const Arrow = () => <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>;
// The one landing photograph without a copy in public/editorial.
export const hands = (width: 960 | 1280) => 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Hands_and_threads.jpg/' + width + 'px-Hands_and_threads.jpg';
