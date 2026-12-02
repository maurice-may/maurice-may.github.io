// Add a metadata entry and use the converter's output basename as image.
// Acquisition: seconds for exposure and integration; each exposureGroups entry is one light-frame session.
// Set integrationSeconds only for a known independent total; integrationEstimated marks an estimate.
// Estimate individual group values with framesEstimated/secondsEstimated; ranges use integrationRange and framesRange.
const broadband = 'Daystar UV/IR Cut · 2-inch';
const dualband = 'Optolong L-eXtreme · 2-inch';
const portfolio = [
  {title:'Heart Nebula', designation:'IC 1805', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 7,500 light-years', description:'A cloud of ionized gas and dust surrounding young stars in the Milky Way.', image:'ic1805_hoo',
    exposureGroups:[{frames:240, seconds:15}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'},
  {title:'Soul Nebula', designation:'IC 1848', category:'Emission Nebulae', type:'Emission nebula and star cluster', constellation:'Cassiopeia', distance:'Approximately 7,500 light-years', description:'A star-forming region of glowing gas and young stars, neighbouring the Heart Nebula.', image:'neuedarks', thumbnail:{x:5, y:-6, scale:1.15},
    integrationSeconds:3600, integrationEstimated:true, exposureGroups:[{frames:20, framesEstimated:true, seconds:180, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'With autoguiding'},
  {title:'Dumbbell Nebula', designation:'M27', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Vulpecula', distance:'Approximately 1,300 light-years', description:'A shell of gas shed by a dying star, illuminated by its hot central remnant.', image:'m27-kontrast',
    integrationSeconds:60, integrationEstimated:true, exposureGroups:[{frames:12, framesEstimated:true, seconds:5}], filters:broadband, imagingType:'Broadband'},
  {title:'Andromeda Galaxy', designation:'M31', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 2.5 million light-years', description:'The nearest large spiral galaxy to the Milky Way, seen across intergalactic space.', image:'m31', exposureGroups:[{frames:1, seconds:180}], filters:broadband, imagingType:'Broadband'},
  {title:'Triangulum Galaxy', designation:'M33', category:'Galaxies', type:'Spiral galaxy', constellation:'Triangulum', distance:'Approximately 2.7 million light-years', description:'A nearby spiral galaxy in the Local Group, rich in star-forming regions.', image:'m33_3', version:'Broadband · 2× Drizzle', exposureGroups:[{frames:60, seconds:180}], filters:broadband, imagingType:'Broadband'},
  {title:'Triangulum Galaxy', designation:'M33', category:'Galaxies', type:'Spiral galaxy', constellation:'Triangulum', distance:'Approximately 2.7 million light-years', description:'A nearby spiral galaxy in the Local Group, with star-forming regions enhanced by additional H-alpha signal.', image:'m33-h-alpha-enhanced', version:'H-alpha Enhanced · No Drizzle',
    exposureGroups:[{filter:'Broadband · Daystar UV/IR Cut', frames:60, seconds:180}, {filter:'Dualband (H-alpha + OIII) · Optolong L-eXtreme', frames:6, seconds:300}], lightFrames:66,
    filters:'Daystar UV/IR Cut (broadband); Optolong L-eXtreme (dualband: H-alpha + OIII)', imagingType:'Broadband + Dualband (H-alpha signal used)',
    date:'Broadband: previous session, exact date unknown; dualband: December 1, 2026',
    processing:'Original non-drizzled broadband dataset (shared with the Broadband · 2× Drizzle version), enhanced with only the H-alpha signal from the additional dualband capture. No Drizzle.'},
  {title:'Hercules Globular Cluster', designation:'M13', category:'Globular Clusters', type:'Globular cluster', constellation:'Hercules', distance:'Approximately 25,000 light-years', description:'A densely packed, ancient cluster of hundreds of thousands of stars orbiting the Milky Way.', image:'m13', integrationSeconds:60, exposureGroups:[{frames:12, framesEstimated:true, seconds:5, secondsEstimated:true}], filters:broadband, imagingType:'Broadband'},
  {title:'Pleiades', designation:'M45', category:'Reflection Nebulae and Star Clusters', type:'Open star cluster and reflection nebula', constellation:'Taurus', distance:'Approximately 440 light-years', description:'Young stars shine through interstellar dust that reflects their blue light.', image:'third_m45', exposureGroups:[{frames:10, seconds:180}], filters:broadband, imagingType:'Broadband'},
  {title:'Ring Nebula', designation:'M57', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Lyra', distance:'Approximately 2,500 light-years', description:'An expanding shell of gas illuminated by the hot remnant of a Sun-like star.', image:'m57.2', integrationRange:[600,900], exposureGroups:[{framesRange:[30,45], seconds:20}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'},
  {title:'Mineral Moon', designation:'', category:'Lunar Photography', type:'Natural satellite', constellation:'', distance:'Approximately 384,400 km', description:'Subtle colours across the lunar surface reveal differences in the composition of its rocks.', image:'grau', capturedFrames:5000, exposureSeconds:.003, stackingPercent:85, stackedFrames:4250, filters:broadband, imagingType:'Broadband', technique:'Lunar lucky imaging'},
  {title:'Pacman Nebula', designation:'NGC 281', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 9,500 light-years', description:'A star-forming cloud with dark dust silhouetted against glowing hydrogen.', image:'ngc281', thumbnail:{x:5, y:-6, scale:1.15}, exposureGroups:[{frames:42, seconds:300}], filters:dualband, imagingType:'Dualband / Narrowband', bandpass:'H-alpha + OIII · 7 nm'},
  {title:'Silver Sliver Galaxy', designation:'NGC 891', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 30 million light-years', description:'An edge-on spiral galaxy bisected by a prominent lane of interstellar dust.', image:'ngc891.2', integrationSeconds:1200, integrationEstimated:true, exposureGroups:[{frames:150, framesEstimated:true, seconds:8, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'},
  {title:'Crescent Nebula', designation:'NGC 6888', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cygnus', distance:'Approximately 5,000 light-years', description:'Stellar winds from a massive Wolf–Rayet star shape a glowing shell of gas.', image:'ngc6888-revision', integrationSeconds:2400, exposureGroups:[{frames:120, framesEstimated:true, seconds:20, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'},
  {title:'Eastern Veil Nebula', designation:'NGC 6992', category:'Supernova Remnants', type:'Supernova remnant', constellation:'Cygnus', distance:'Approximately 2,400 light-years', description:'Delicate filaments mark part of the expanding debris of an ancient stellar explosion.', image:'finalngc6992.2', thumbnail:{x:6, y:-6, scale:1.16}, hero:{x:50, y:50, scale:1.16, rotation:3}, exposureGroups:[{frames:60, seconds:180}], filters:dualband, imagingType:'Dualband / Narrowband', bandpass:'H-alpha + OIII · 7 nm'},
  {title:'Spiral Galaxy', designation:'NGC 7331', category:'Galaxies', type:'Spiral galaxy', constellation:'Pegasus', distance:'Approximately 40 million light-years', description:'A spiral galaxy accompanied in the sky by more distant background galaxies.', image:'ngc7331.3', integrationSeconds:1800, integrationEstimated:true, exposureGroups:[{frames:180, framesEstimated:true, seconds:10}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}
].map(item => ({date:'', integrationSeconds:null, lightFrames:null, exposureSeconds:null, exposureGroups:[], nights:null, telescope:'', camera:'', mount:'', filters:'', processing:'', ...item}));
const grid = document.querySelector('#gallery-grid'), lightbox = document.querySelector('#lightbox');
const filters = document.querySelector('#gallery-filters'), viewerImage = document.querySelector('#lightbox-image');
const imageWrap = document.querySelector('.lightbox-image-wrap'), infoButton = document.querySelector('.lightbox-info');
let activeIndex = 0, category = 'All', featuredViewer = false;
const distanceLabel = value => value ? value.replace(/^Approximately\s+/i, '') + ' away' : '';
function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const hours = Math.floor(seconds / 3600), minutes = Math.floor(seconds % 3600 / 60), remainder = seconds % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`, remainder && `${remainder} s`].filter(Boolean).join(' ');
}
const formatExposure = seconds => Number.isFinite(seconds) && seconds > 0 ? (seconds < 1 ? `${Number((seconds * 1000).toPrecision(6))} ms` : `${seconds} s`) : '';
const estimated = (value, flag) => value ? (flag ? '~' : '') + value : '';
function integrationLabel(item) {
  if (item.integrationRange) return `~${item.integrationRange[0] / 60}–${item.integrationRange[1] / 60} min`;
  return estimated(formatDuration(integrationTime(item)), item.integrationEstimated);
}
function integrationTime(item) {
  if (Number.isFinite(item.integrationSeconds) && item.integrationSeconds > 0) return item.integrationSeconds;
  if (item.integrationRange) return null;
  const groupTime = g => Number.isFinite(g.integrationSeconds) && g.integrationSeconds > 0 ? g.integrationSeconds : Number.isFinite(g.frames) && g.frames > 0 && Number.isFinite(g.seconds) && g.seconds > 0 ? g.frames * g.seconds : null;
  if (item.exposureGroups.length && item.exposureGroups.every(g => !g.framesEstimated && !g.secondsEstimated && groupTime(g) !== null))
    return item.exposureGroups.reduce((sum, g) => sum + groupTime(g), 0);
  return Number.isFinite(item.lightFrames) && item.lightFrames > 0 && Number.isFinite(item.exposureSeconds) && item.exposureSeconds > 0 ? item.lightFrames * item.exposureSeconds : null;
}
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
    button.setAttribute('aria-label', `View ${[item.title, item.version].filter(Boolean).join(' · ')}`);
    const img = document.createElement('img'); img.src = `assets/images/thumbnails/${item.image}.webp`; img.alt = [item.title, item.version].filter(Boolean).join(' · '); img.loading = 'lazy'; img.decoding = 'async';
    if (item.thumbnail) {
      const {x = 0, y = 0, scale = 1, rotation = 0} = item.thumbnail;
      img.style.transform = `translate(${x}%, ${y}%) scale(${scale}) rotate(${rotation}deg)`;
    }
    const caption = document.createElement('span'); caption.className = 'gallery-caption';
    const detail = document.createElement('p'); detail.textContent = [item.designation, item.version, distanceLabel(item.distance)].filter(Boolean).join(' · ');
    const title = document.createElement('h3'); title.textContent = item.title; caption.append(detail, title);
    const arrow = document.createElement('span'); arrow.className = 'view'; arrow.setAttribute('aria-hidden','true'); arrow.textContent = '↗';
    button.append(img, caption, arrow); button.addEventListener('click', () => { featuredViewer = false; showImage(index); lightbox.showModal(); document.body.classList.add('viewer-open'); requestAnimationFrame(fitImage); }); return button;
  }));
}
// Transform only the photograph. The controls and information stay fixed.
let scale = 1, panX = 0, panY = 0, fitWidth = 0, fitHeight = 0, maxScale = 1, infoVisible = true;
const pointers = new Map();
let gesture = null, lastTap = 0;
function updateInfo() {
  const shown = infoVisible && scale <= 1.001;
  lightbox.classList.toggle('info-hidden', !shown);
  infoButton.setAttribute('aria-pressed', String(infoVisible));
  infoButton.setAttribute('aria-label', infoVisible ? 'Hide image information' : 'Show image information');
}
function drawImage() {
  const bounds = imageWrap.getBoundingClientRect();
  const limitX = Math.max(0, (fitWidth * scale - bounds.width) / 2);
  const limitY = Math.max(0, (fitHeight * scale - bounds.height) / 2);
  panX = Math.max(-limitX, Math.min(limitX, panX)); panY = Math.max(-limitY, Math.min(limitY, panY));
  viewerImage.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  imageWrap.classList.toggle('is-zoomed', scale > 1.001); updateInfo();
}
function resetView() { scale = 1; panX = 0; panY = 0; pointers.clear(); gesture = null; drawImage(); }
function fitImage() {
  if (!viewerImage.naturalWidth || !lightbox.open) return;
  const rect = imageWrap.getBoundingClientRect();
  const fit = Math.min(rect.width / viewerImage.naturalWidth, rect.height / viewerImage.naturalHeight, 1);
  fitWidth = viewerImage.naturalWidth * fit; fitHeight = viewerImage.naturalHeight * fit;
  maxScale = Math.max(1, 1 / fit);
  viewerImage.style.width = `${fitWidth}px`; viewerImage.style.height = `${fitHeight}px`;
  resetView();
}
function zoomAt(nextScale, clientX, clientY) {
  const rect = imageWrap.getBoundingClientRect(), x = clientX - rect.left - rect.width / 2, y = clientY - rect.top - rect.height / 2;
  const next = Math.max(1, Math.min(maxScale, nextScale)), ratio = next / scale;
  panX = x - (x - panX) * ratio; panY = y - (y - panY) * ratio; scale = next; drawImage();
}
imageWrap.addEventListener('wheel', event => { event.preventDefault(); zoomAt(scale * Math.exp(-event.deltaY * .0015), event.clientX, event.clientY); }, {passive:false});
imageWrap.addEventListener('dblclick', event => { event.preventDefault(); resetView(); });
imageWrap.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  imageWrap.setPointerCapture(event.pointerId); pointers.set(event.pointerId, {x:event.clientX, y:event.clientY});
  const points = [...pointers.values()];
  if (points.length === 1) gesture = {x:event.clientX, y:event.clientY, panX, panY, moved:false};
  else if (points.length === 2) gesture = {distance:Math.hypot(points[0].x-points[1].x, points[0].y-points[1].y)};
});
imageWrap.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId)) return;
  const previous = pointers.get(event.pointerId); pointers.set(event.pointerId, {x:event.clientX, y:event.clientY});
  const points = [...pointers.values()];
  if (points.length === 1 && gesture && 'x' in gesture) {
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) gesture.moved = true;
    panX = gesture.panX + dx; panY = gesture.panY + dy; drawImage();
  } else if (points.length === 2 && gesture && 'distance' in gesture) {
    const other = points.find(p => p !== pointers.get(event.pointerId));
    const oldMidX = (previous.x + other.x) / 2, oldMidY = (previous.y + other.y) / 2;
    const midX = (event.clientX + other.x) / 2, midY = (event.clientY + other.y) / 2;
    panX += midX - oldMidX; panY += midY - oldMidY;
    const distance = Math.hypot(points[0].x-points[1].x, points[0].y-points[1].y);
    if (gesture.distance > 0) zoomAt(scale * distance / gesture.distance, midX, midY);
    gesture.distance = distance;
  }
});
function endPointer(event) {
  if (!pointers.has(event.pointerId)) return;
  const isTap = event.pointerType === 'touch' && pointers.size === 1 && gesture && 'moved' in gesture && !gesture.moved;
  pointers.delete(event.pointerId);
  if (isTap) { const now = Date.now(); if (now - lastTap < 350) { resetView(); lastTap = 0; } else lastTap = now; }
  const remaining = [...pointers.values()][0];
  gesture = remaining ? {x:remaining.x, y:remaining.y, panX, panY, moved:true} : null;
}
imageWrap.addEventListener('pointerup', endPointer); imageWrap.addEventListener('pointercancel', endPointer);
viewerImage.addEventListener('load', fitImage);
window.addEventListener('resize', () => { if (lightbox.open) fitImage(); });
infoButton.addEventListener('click', () => { infoVisible = !infoVisible; updateInfo(); });
const acquisitionDetails = document.createElement('details');
acquisitionDetails.className = 'acquisition-details';
const acquisitionSummary = document.createElement('summary'); acquisitionSummary.textContent = 'Acquisition details';
const acquisitionList = document.createElement('dl'); acquisitionDetails.append(acquisitionSummary, acquisitionList);
document.querySelector('#lightbox-details').append(acquisitionDetails);
function renderFields(target, fields) {
  target.replaceChildren(...fields.filter(([,value]) => value).map(([label,value]) => {
    const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; div.append(dt,dd); return div;
  }));
}
function showImage(index) {
  activeIndex = index; const item = portfolio[index]; resetView(); infoVisible = true; updateInfo();
  viewerImage.src = `assets/images/full/${item.image}.webp`; viewerImage.alt = [item.title, item.version].filter(Boolean).join(' · ');
  lightbox.setAttribute('aria-label', [item.title, item.version].filter(Boolean).join(' · '));
  document.querySelector('#lightbox-title').textContent = item.title;
  document.querySelector('#lightbox-designation').textContent = [item.designation, item.version, item.type].filter(Boolean).join(' · ');
  document.querySelector('#lightbox-description').textContent = item.description;
  const groups = item.exposureGroups.map(g => {
    const frames = g.framesRange ? `~${g.framesRange[0]}–${g.framesRange[1]}` : estimated(g.frames && g.frames.toLocaleString('en-US'), g.framesEstimated);
    return [g.filter, [frames && g.seconds && `${frames} × ${estimated(formatExposure(g.seconds), g.secondsEstimated)}`, formatDuration(g.integrationSeconds)].filter(Boolean).join(' / ')].filter(Boolean).join(': ');
  }).filter(Boolean).join(' · ');
  const lunar = item.capturedFrames;
  renderFields(document.querySelector('#lightbox-specs'), [['Constellation',item.constellation],['Distance',distanceLabel(item.distance)],['Total integration',integrationLabel(item)],['Captured frames',lunar && lunar.toLocaleString('en-US')],['Exposure',lunar && formatExposure(item.exposureSeconds)],['Stacked',lunar && `~${item.stackingPercent}%`]]);
  renderFields(acquisitionList, [['Exposures',groups],['Estimated stacked frames',item.stackedFrames && `~${item.stackedFrames.toLocaleString('en-US')}`],['Filter',item.filters],['Imaging type',item.imagingType],['Bandpass',item.bandpass],['Guiding',item.guiding],['Technique',item.technique],['Acquisition date',item.date],['Imaging nights',item.nights],['Light frames',item.lightFrames],['Exposure duration',!lunar && formatExposure(item.exposureSeconds)],['Telescope',item.telescope],['Camera',item.camera],['Mount',item.mount],['Processing',item.processing]]);
  acquisitionDetails.open = false; acquisitionDetails.hidden = !acquisitionList.childElementCount;
}
function navigate(step) { const items = featuredViewer ? portfolio.map((item, index) => ({item, index})) : visible(), position = items.findIndex(({index}) => index === activeIndex); showImage(items[(position + step + items.length) % items.length].index); }
renderFilters(); renderGallery();
// Set to an image basename such as 'm31' to pin the desktop feature; null selects randomly.
const fixedDesktopHero = null;
const heroCandidates = portfolio.filter(item => item.hero?.eligible !== false);
const desktopFeature = heroCandidates.find(item => item.image === fixedDesktopHero) ||
  heroCandidates[Math.floor(Math.random() * heroCandidates.length)];
const desktopHeroImage = document.querySelector('#desktop-hero-image');
const desktopHeroCaption = document.querySelector('#desktop-hero-caption');
const desktopMedia = window.matchMedia('(min-width:701px)');
function prepareDesktopHero() {
  if (!desktopMedia.matches || !desktopFeature || desktopHeroImage.dataset.requested) return;
  desktopHeroImage.dataset.requested = 'true';
  const {x = 50, y = 50, scale = 1, rotation = 0} = desktopFeature.hero || {};
  desktopHeroImage.style.setProperty('--feature-x', `${x}%`);
  desktopHeroImage.style.setProperty('--feature-y', `${y}%`);
  desktopHeroImage.style.setProperty('--feature-scale', scale);
  desktopHeroImage.style.setProperty('--feature-rotation', `${rotation}deg`);
  desktopHeroImage.src = `assets/images/thumbnails/${desktopFeature.image}.webp`;
  desktopHeroImage.decode().then(() => {
    document.querySelector('#desktop-hero-meta').textContent = ['Featured object', distanceLabel(desktopFeature.distance)].filter(Boolean).join(' · ');
    document.querySelector('#desktop-hero-title').textContent = [desktopFeature.title, desktopFeature.designation, desktopFeature.version].filter(Boolean).join(' · ');
    document.querySelector('#desktop-hero-acquisition').textContent = [integrationLabel(desktopFeature), desktopFeature.imagingType].filter(Boolean).join(' · ');
    desktopHeroCaption.setAttribute('aria-label', `View ${[desktopFeature.title, desktopFeature.version].filter(Boolean).join(' · ')}`);
    desktopHeroImage.classList.add('is-ready'); desktopHeroCaption.hidden = false;
  }).catch(() => { delete desktopHeroImage.dataset.requested; });
}
desktopMedia.addEventListener('change', prepareDesktopHero);
prepareDesktopHero();
desktopHeroCaption.addEventListener('click', () => {
  featuredViewer = true;
  showImage(portfolio.indexOf(desktopFeature)); lightbox.showModal(); document.body.classList.add('viewer-open'); requestAnimationFrame(fitImage);
});
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.previous').addEventListener('click', () => navigate(-1));
document.querySelector('.next').addEventListener('click', () => navigate(1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', () => { viewerImage.removeAttribute('src'); document.body.classList.remove('viewer-open'); resetView(); });
document.addEventListener('keydown', event => {
  if (!lightbox.open) return;
  if (event.key === 'Escape') { event.preventDefault(); lightbox.close(); }
  else if (event.key === 'ArrowLeft') navigate(-1);
  else if (event.key === 'ArrowRight') navigate(1);
  else if (['+', '=', '-', '0'].includes(event.key)) {
    event.preventDefault();
    if (event.key === '0') resetView();
    else { const r = imageWrap.getBoundingClientRect(); zoomAt(scale * (event.key === '-' ? 1 / 1.2 : 1.2), r.left + r.width / 2, r.top + r.height / 2); }
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();
const menuButton = document.querySelector('.menu-toggle'), nav = document.querySelector('.site-nav');
menuButton.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', open); });
nav.addEventListener('click', () => { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
