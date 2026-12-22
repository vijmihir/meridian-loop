// A page title from its address: "meadow-and-thread" reads "Meadow & Thread".
export const titleOf = (slug: string) => slug.split('-').map(w => w === 'and' ? '&' : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
