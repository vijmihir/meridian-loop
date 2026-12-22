import Link from 'next/link';
export default function Landing(){
  return <><section className="public-hero"><h1>From fibre to finished piece.</h1><div>
    <p>Meridian Loop connects clothing brands with manufacturers across Asia. Source a garment, review the evidence, or discover what independent brands are making.</p>
    <Link className="button" href="/brand/find-factory">Find a factory</Link></div></section>
    <figure className="public-photo"><img src="/editorial/dye-works.jpg" alt="A dyer tending parallel rows of coloured cotton and silk yarn"/>
    <figcaption>Yarn drying at a dye works · <a href="https://commons.wikimedia.org/wiki/File:Drying_the_cotton_silk_fabric.jpg">Sopyaylynn</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption></figure>
    <div className="public-doors"><article><h2>For brands</h2><p>Compare capabilities, request quotes and arrange a sample.</p><Link href="/brand/login">Enter the brand portal →</Link></article>
    <article><h2>For factories</h2><p>Publish site evidence, review invitations and quote on work.</p><Link href="/factory/login">Enter the factory portal →</Link></article>
    <article><h2>For shoppers</h2><p>Discover products, read their sourcing records and buy from the brand.</p><Link href="/shop">Explore the shop →</Link></article></div></>;
}
