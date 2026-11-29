// Add a metadata entry and use the converter's output basename as image.
// Personal acquisition fields remain empty until supplied for each photograph.
const portfolio = [
  {title:'Heart Nebula', designation:'IC 1805', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 7,500 light-years', description:'A cloud of ionized gas and dust surrounding young stars in the Milky Way.', image:'ic1805_hoo'},
  {title:'Nebula — identification pending', designation:'', category:'Emission Nebulae', type:'Emission nebula', constellation:'', distance:'', description:'', image:'neuedarks'},
  {title:'Dumbbell Nebula', designation:'M27', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Vulpecula', distance:'Approximately 1,300 light-years', description:'A shell of gas shed by a dying star, illuminated by its hot central remnant.', image:'m27-kontrast'},
  {title:'Andromeda Galaxy', designation:'M31', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 2.5 million light-years', description:'The nearest large spiral galaxy to the Milky Way, seen across intergalactic space.', image:'m31'},
  {title:'Triangulum Galaxy', designation:'M33', category:'Galaxies', type:'Spiral galaxy', constellation:'Triangulum', distance:'Approximately 2.7 million light-years', description:'A nearby spiral galaxy in the Local Group, rich in star-forming regions.', image:'m33_3'},
  {title:'Pleiades', designation:'M45', category:'Reflection Nebulae and Star Clusters', type:'Open star cluster and reflection nebula', constellation:'Taurus', distance:'Approximately 440 light-years', description:'Young stars shine through interstellar dust that reflects their blue light.', image:'third_m45'},
  {title:'Ring Nebula', designation:'M57', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Lyra', distance:'Approximately 2,500 light-years', description:'An expanding shell of gas illuminated by the hot remnant of a Sun-like star.', image:'m57.2'},
  {title:'Mineral Moon', designation:'', category:'Lunar Photography', type:'Natural satellite', constellation:'', distance:'Approximately 384,400 km', description:'Subtle colours across the lunar surface reveal differences in the composition of its rocks.', image:'grau'},
  {title:'Pacman Nebula', designation:'NGC 281', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 9,500 light-years', description:'A star-forming cloud with dark dust silhouetted against glowing hydrogen.', image:'ngc281'},
  {title:'Silver Sliver Galaxy', designation:'NGC 891', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 30 million light-years', description:'An edge-on spiral galaxy bisected by a prominent lane of interstellar dust.', image:'ngc891.2'},
  {title:'Crescent Nebula', designation:'NGC 6888', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cygnus', distance:'Approximately 5,000 light-years', description:'Stellar winds from a massive Wolf–Rayet star shape a glowing shell of gas.', image:'ngc6888-revision'},
  {title:'Eastern Veil Nebula', designation:'NGC 6992', category:'Supernova Remnants', type:'Supernova remnant', constellation:'Cygnus', distance:'Approximately 2,400 light-years', description:'Delicate filaments mark part of the expanding debris of an ancient stellar explosion.', image:'finalngc6992.2'},
  {title:'Spiral Galaxy', designation:'NGC 7331', category:'Galaxies', type:'Spiral galaxy', constellation:'Pegasus', distance:'Approximately 40 million light-years', description:'A spiral galaxy accompanied in the sky by more distant background galaxies.', image:'ngc7331.3'}
].map(item => ({date:'', integration:'', exposures:'', exposureDuration:'', telescope:'', camera:'', mount:'', filters:'', processing:'', ...item}));
const grid = document.querySelector('#gallery-grid'), lightbox = document.querySelector('#lightbox');
const filters = document.querySelector('#gallery-filters'), viewerImage = document.querySelector('#lightbox-image');
const imageWrap = document.querySelector('.lightbox-image-wrap'), zoom = document.querySelector('#lightbox-zoom');
let activeIndex = 0, category = 'All';
const visible = () => portfolio.map((item, index) => ({item, index})).filter(({item}) => category === 'All' || item.category === category);
function renderFilters() {
  filters.replaceChildren(...['All', ...new Set(portfolio.map(item => item.category))].map(name => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = name;
    button.setAttribute('aria-pressed', String(category === name));
    button.addEventListener('click', () => { category = name; renderFilters(); renderGallery(); }); return button;
  }));
}
function renderGallery() {
  grid.replaceChildren(...visible().map(({item, index}) => {
    const button = document.createElement('button'); button.className = 'gallery-card'; button.type = 'button';
    button.setAttribute('aria-label', `View ${item.title}`);
    const img = document.createElement('img'); img.src = `assets/images/thumbnails/${item.image}.webp`; img.alt = item.title; img.loading = 'lazy'; img.decoding = 'async';
    const caption = document.createElement('span'); caption.className = 'gallery-caption';
    const detail = document.createElement('p'); detail.textContent = [item.designation, item.distance].filter(Boolean).join(' · ');
    const title = document.createElement('h3'); title.textContent = item.title; caption.append(detail, title);
    const arrow = document.createElement('span'); arrow.className = 'view'; arrow.setAttribute('aria-hidden','true'); arrow.textContent = '↗';
    button.append(img, caption, arrow); button.addEventListener('click', () => { showImage(index); lightbox.showModal(); }); return button;
  }));
}
function showImage(index) {
  activeIndex = index; const item = portfolio[index]; imageWrap.classList.remove('zoomed'); zoom.setAttribute('aria-pressed','false'); zoom.textContent = 'Zoom in';
  viewerImage.src = `assets/images/full/${item.image}.webp`; viewerImage.alt = item.title;
  document.querySelector('#lightbox-title').textContent = item.title;
  document.querySelector('#lightbox-designation').textContent = [item.designation, item.type].filter(Boolean).join(' · ');
  document.querySelector('#lightbox-description').textContent = item.description;
  const fields = [['Constellation',item.constellation],['Distance',item.distance],['Acquisition date',item.date],['Integration',item.integration],['Exposures',item.exposures],['Exposure duration',item.exposureDuration],['Telescope',item.telescope],['Camera',item.camera],['Mount',item.mount],['Filters',item.filters],['Processing',item.processing]];
  document.querySelector('#lightbox-specs').replaceChildren(...fields.filter(([,value]) => value).map(([label,value]) => {
    const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; div.append(dt,dd); return div;
  }));
}
function navigate(step) { const items = visible(), position = items.findIndex(({index}) => index === activeIndex); showImage(items[(position + step + items.length) % items.length].index); }
renderFilters(); renderGallery();
zoom.addEventListener('click', () => { const enabled = imageWrap.classList.toggle('zoomed'); zoom.setAttribute('aria-pressed', String(enabled)); zoom.textContent = enabled ? 'Zoom out' : 'Zoom in'; });
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.previous').addEventListener('click', () => navigate(-1));
document.querySelector('.next').addEventListener('click', () => navigate(1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', () => { viewerImage.removeAttribute('src'); });
document.addEventListener('keydown', event => { if (!lightbox.open) return; if (event.key === 'ArrowLeft') navigate(-1); if (event.key === 'ArrowRight') navigate(1); });
document.querySelector('#year').textContent = new Date().getFullYear();
const menuButton = document.querySelector('.menu-toggle'), nav = document.querySelector('.site-nav');
menuButton.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', open); });
nav.addEventListener('click', () => { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
