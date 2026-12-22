// Shared by the three design-direction mockups: real seed data (data.js), stand-in photos, one sample conversation.
(function () {
  const t = (path, name, w = 960) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${name}/${w}px-${name}`;
  const P = {
    hero: { src: t('d/d0', 'Drying_the_cotton_silk_fabric.jpg', 1920), credit: 'Sopyaylynn, CC BY-SA 4.0', alt: 'Dyed yarn drying in long rows in the sun' },
    denim: { src: t('4/41', 'Jeansfabric.jpg'), credit: 'Thegreenj, CC BY-SA 3.0', alt: 'Blue denim twill, close up' },
    silk: { src: t('6/61', 'Indian-dupioni-silk-fabrics.JPG'), credit: 'Smriti tripathi, CC BY 3.0', alt: 'Bolts of raw silk in jewel colours' },
    weave: { src: t('4/4b', 'Hands_and_threads.jpg'), credit: 'Alberto Buscató Vázquez, CC BY-SA 4.0', alt: 'Hands drawing threads at a loom' },
    yarn: { src: t('c/c6', 'Worsted_rug_yarn_on_cones.jpg'), credit: 'Emilymaayy, CC BY-SA 4.0', alt: 'Cones of yarn in soft colours' },
    tailor: { src: t('d/d5', 'Bhura_Singh%2C_Tailor_from_Rampura_Jawaharwala%2C_Punjab%2C_India_01.jpg'), credit: 'Gurdeepdali, CC BY-SA 4.0', alt: 'A tailor at a treadle sewing machine' },
    cloth: { src: t('6/62', 'Cloth-roll.jpg'), credit: 'Samanthafara, CC BY-SA 4.0', alt: 'Rolls of handwoven striped cotton' },
  };
  const photoFor = (m) => {
    const s = `${m.makes} ${m.materials.join(' ')}`;
    if (/denim|jeans/i.test(s)) return P.denim;
    if (/silk/i.test(s)) return P.silk;
    if (/handwoven|weav|batik|block|scarves/i.test(s)) return P.weave;
    if (/yarn|recycled|polyester|knit|jersey/i.test(s)) return P.yarn;
    if (/shirt|dress|outerwear|jacket/i.test(s)) return P.tailor;
    return P.cloth;
  };
  const byId = (id) => window.ML.makers.find((m) => m.id === id);
  const convo = {
    ask: 'Organic cotton T-shirts, about 500 units. GOTS certified, India or Cambodia.',
    brief: [['Product', 'Organic cotton T-shirts'], ['Run size', 'About 500 units'], ['Certification', 'GOTS'], ['Country', 'India or Cambodia'], ['Lead time', 'Any']],
    answer: 'Three manufacturers fit your brief. **Kaveri Organic Knits** in Tirupur takes runs from 300 units and is the quickest, at 35 days. **Sanganer Handblock Collective** takes the smallest runs, from 100, but works in woven cotton rather than jersey. **Mekong Fair Apparel** in Phnom Penh holds GOTS and Fair Trade USA.',
    follow: 'Do you need them dyed, or is natural fine? That narrows it to one.',
    matches: ['kaveri-organic-knits', 'sanganer-handblock', 'mekong-fair-apparel'].map(byId),
    checks: { 'kaveri-organic-knits': ['In India', 'GOTS', 'Runs from 300'], 'sanganer-handblock': ['In India', 'GOTS', 'Runs from 100'], 'mekong-fair-apparel': ['In Cambodia', 'GOTS', 'Runs from 500'] },
    chips: ['Tell me more about Kaveri', 'Compare all three', 'Only within 40 days', 'How do I contact them?'],
  };
  const bold = (s) => s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  window.MLX = { P, photoFor, byId, convo, bold };
})();
