const grid = document.querySelector('#gallery-grid'), lightbox = document.querySelector('#lightbox');
const filters = document.querySelector('#gallery-filters'), viewerImage = document.querySelector('#lightbox-image');
const imageWrap = document.querySelector('.lightbox-image-wrap'), infoButton = document.querySelector('.lightbox-info');
let activeIndex = 0, activeRevision = '', category = 'All', featuredViewer = false, imageRequest = 0, directViewer = false;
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
    button.setAttribute('aria-label', `View ${[item.title, item.version, item.revisions.length > 1 ? `${item.revisions.length} revisions` : ''].filter(Boolean).join(' · ')}`);
    const img = document.createElement('img'); img.src = `assets/images/thumbnails/${item.image}.webp`; img.alt = [item.title, item.version].filter(Boolean).join(' · '); img.loading = 'lazy'; img.decoding = 'async';
    if (item.thumbnail) {
      const {x = 0, y = 0, scale = 1, rotation = 0} = item.thumbnail;
      img.style.transform = `translate(${x}%, ${y}%) scale(${scale}) rotate(${rotation}deg)`;
    }
    const caption = document.createElement('span'); caption.className = 'gallery-caption';
    const detail = document.createElement('p'); detail.textContent = [item.designation, item.version, distanceLabel(item.distance), item.revisions.length > 1 ? `${item.revisions.length} revisions` : ''].filter(Boolean).join(' · ');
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
const details = document.querySelector('#lightbox-details');
const revisionControls = document.createElement('section'); revisionControls.className = 'revision-controls';
revisionControls.setAttribute('aria-label', 'Image revisions');
revisionControls.innerHTML = '<p class="revision-label">Image revisions</p><div class="revision-row"><button type="button" class="revision-previous" aria-label="Previous revision">←</button><div class="revision-current" aria-live="polite"><span class="revision-count"></span><span class="revision-title"></span></div><button type="button" class="revision-next" aria-label="Next revision">→</button></div><p class="revision-description"></p>';
details.append(revisionControls, acquisitionDetails);
const relatedNotes = document.createElement('details');
relatedNotes.className = 'related-notes'; relatedNotes.hidden = true;
const relatedSummary = document.createElement('summary'); relatedSummary.textContent = 'Related Field Notes';
const relatedList = document.createElement('ul'); relatedNotes.append(relatedSummary, relatedList); details.append(relatedNotes);
let publishedNotes = [];
const portfolioStatistics = calculatePortfolioStatistics(portfolioObjects);
function renderPortfolioStatistics(noteCount = null) {
  const root = document.querySelector('#statistics-content');
  const stats = portfolioStatistics;
  const duration = (seconds, approx) => approx && seconds < 450 ? '< 15 min' : (approx ? '~' : '') + formatDuration(approx ? Math.round(seconds / 900) * 900 : seconds);
  const values = [[stats.objects, 'Astronomical objects'], [stats.revisions, 'Photographic revisions']];
  if (stats.integration) values.push([duration(stats.integration, stats.estimatedTime), 'Deep-sky integration · documented']);
  if (stats.frames) values.push([stats.frames.toLocaleString('en-US'), 'Confirmed lightframes · documented']);
  if (noteCount > 0) values.push([noteCount, 'Published Field Notes']);
  const grid = document.createElement('dl'); grid.className = 'statistics-grid';
  values.forEach(([value, label]) => { const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; div.append(dt, dd); grid.append(div); });
  const note = document.createElement('p'); note.className = 'statistics-note';
  const qualifiers = [];
  if (stats.estimatedTime) qualifiers.push('~ includes estimates, rounded to the nearest 15 minutes');
  if (stats.incompleteTime || stats.incompleteFrames) qualifiers.push('Documented subtotals exclude incomplete or uncertain records');
  if (stats.conflicts.length) qualifiers.push('Conflicting dataset records are excluded');
  note.textContent = qualifiers.join('. ') + (qualifiers.length ? '.' : '');
  const breakdown = document.createElement('details'); breakdown.className = 'statistics-breakdown';
  const summary = document.createElement('summary'); summary.textContent = 'Explore the numbers';
  const list = document.createElement('ul');
  for (const [type, seconds] of Object.entries(stats.byType)) if (seconds) {
    const li = document.createElement('li'); li.textContent = `${type} integration · ${duration(seconds, stats.estimatedByType[type])} documented`; list.append(li);
  }
  stats.categories.forEach(([name, count]) => { const li = document.createElement('li'); li.textContent = `${name} · ${count}`; list.append(li); });
  breakdown.append(summary, list); root.replaceChildren(grid, note, breakdown);
}
renderPortfolioStatistics();
function renderRelatedNotes() {
  const object = portfolioObjects[activeIndex];
  const matching = publishedNotes.filter(note => note.relatedObjects.includes(object.id) || note.relatedRevisions.includes(`${object.id}:${activeRevision}`));
  relatedList.replaceChildren(...matching.map(note => {
    const li = document.createElement('li'), a = document.createElement('a'), meta = document.createElement('span');
    a.href = `journal/${encodeURIComponent(note.slug)}/`; a.textContent = note.title;
    meta.textContent = [note.category, note.date].filter(Boolean).join(' · '); li.append(a, meta); return li;
  }));
  relatedNotes.hidden = matching.length === 0;
  if (relatedNotes.hidden) relatedNotes.open = false;
}
fetch('journal/index.json').then(response => { if (!response.ok) throw new Error('Journal unavailable'); return response.json(); })
  .then(notes => {
    if (!Array.isArray(notes)) return;
    publishedNotes = notes.filter(note => note && note.published === true && typeof note.title === 'string' && typeof note.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(note.slug) && Array.isArray(note.relatedObjects) && Array.isArray(note.relatedRevisions))
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    renderPortfolioStatistics(notes.filter(note => note && note.published === true).length);
    renderRelatedNotes();
  }).catch(() => { publishedNotes = []; renderRelatedNotes(); });
function renderFields(target, fields) {
  target.replaceChildren(...fields.filter(([,value]) => value).map(([label,value]) => {
    const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; div.append(dt,dd); return div;
  }));
}
function showImage(index, revisionId = portfolioObjects[index].primaryRevision) {
  activeIndex = index; activeRevision = revisionId;
  const object = portfolioObjects[index], item = projectRevision(object, revisionId);
  if (directViewer) {
    const url = new URL(location.href); url.searchParams.set('object', object.id); url.searchParams.set('revision', revisionId);
    history.replaceState(history.state, '', url);
  }
  renderRelatedNotes();
  const revisionIndex = object.revisions.findIndex(revision => revision.id === revisionId);
  fitWidth = 0; fitHeight = 0; maxScale = 1; resetView(); infoVisible = true; updateInfo();
  const request = ++imageRequest, url = `assets/images/full/${item.image}.webp`;
  viewerImage.removeAttribute('src'); viewerImage.alt = '';
  const loadingImage = new Image();
  loadingImage.onload = () => {
    if (request !== imageRequest) return;
    viewerImage.alt = [item.title, item.version].filter(Boolean).join(' · ');
    viewerImage.src = url;
  };
  loadingImage.src = url;
  lightbox.setAttribute('aria-label', [item.title, item.version].filter(Boolean).join(' · '));
  document.querySelector('#lightbox-title').textContent = item.title;
  document.querySelector('#lightbox-designation').textContent = [item.designation, item.version, item.type].filter(Boolean).join(' · ');
  document.querySelector('#lightbox-description').textContent = item.description;
  revisionControls.hidden = object.revisions.length < 2;
  revisionControls.querySelector('.revision-count').textContent = `Revision ${String(revisionIndex + 1).padStart(2, '0')} / ${String(object.revisions.length).padStart(2, '0')}`;
  revisionControls.querySelector('.revision-title').textContent = item.version || '';
  const revisionDescription = revisionControls.querySelector('.revision-description');
  revisionDescription.textContent = item.revisionDescription || '';
  revisionDescription.hidden = !item.revisionDescription;
  const groups = item.exposureGroups.map(g => {
    const frames = g.framesRange ? `~${g.framesRange[0]}–${g.framesRange[1]}` : estimated(g.frames && g.frames.toLocaleString('en-US'), g.framesEstimated);
    return [g.filter, [frames && g.seconds && `${frames} × ${estimated(formatExposure(g.seconds), g.secondsEstimated)}`, formatDuration(g.integrationSeconds)].filter(Boolean).join(' / ')].filter(Boolean).join(': ');
  }).filter(Boolean).join(' · ');
  const lunar = item.capturedFrames;
  renderFields(document.querySelector('#lightbox-specs'), [['Constellation',item.constellation],['Distance',distanceLabel(item.distance)],['Total integration',integrationLabel(item)],['Captured frames',lunar && lunar.toLocaleString('en-US')],['Exposure',lunar && formatExposure(item.exposureSeconds)],['Stacked',lunar && `~${item.stackingPercent}%`]]);
  renderFields(acquisitionList, [['Exposures',groups],['Estimated stacked frames',item.stackedFrames && `~${item.stackedFrames.toLocaleString('en-US')}`],['Filter',item.filters],['Imaging type',item.imagingType],['Bandpass',item.bandpass],['Guiding',item.guiding],['Technique',item.technique],['Acquisition date',item.date],['Imaging nights',item.nights],['Light frames',item.lightFrames],['Exposure duration',!lunar && formatExposure(item.exposureSeconds)],['Telescope',item.telescope],['Camera',item.camera],['Mount',item.mount],['Processing',item.processing]]);
  acquisitionDetails.open = false; acquisitionDetails.hidden = !acquisitionList.childElementCount;
}
function navigateRevision(step) {
  const object = portfolioObjects[activeIndex];
  const position = object.revisions.findIndex(revision => revision.id === activeRevision);
  showImage(activeIndex, object.revisions[(position + step + object.revisions.length) % object.revisions.length].id);
}
revisionControls.querySelector('.revision-previous').addEventListener('click', () => navigateRevision(-1));
revisionControls.querySelector('.revision-next').addEventListener('click', () => navigateRevision(1));
function navigate(step) { const items = featuredViewer ? portfolio.map((item, index) => ({item, index})) : visible(), position = items.findIndex(({index}) => index === activeIndex); showImage(items[(position + step + items.length) % items.length].index); }
renderFilters(); renderGallery();
// Select objects, not revisions, once per page visit. A revision must be eligible on both layouts.
const heroCandidates = portfolio.filter(item => item.hero?.eligible !== false && item.hero?.desktop?.eligible !== false && item.hero?.mobile?.eligible !== false);
const desktopFeature = heroCandidates[Math.floor(Math.random() * heroCandidates.length)];
const desktopHeroImage = document.querySelector('#desktop-hero-image');
const desktopHeroCaption = document.querySelector('#desktop-hero-caption');
const mobileHeroImage = document.querySelector('.mobile-hero');
const mobileHeroCaption = document.querySelector('#mobile-hero-caption');
const desktopMedia = window.matchMedia('(min-width:701px)');
function prepareFeaturedHero() {
  if (!desktopFeature) return;
  const desktop = desktopMedia.matches;
  const img = desktop ? desktopHeroImage : mobileHeroImage;
  const caption = desktop ? desktopHeroCaption : mobileHeroCaption;
  if (img.dataset.requested) return;
  img.dataset.requested = 'true';
  const {x = 50, y = 50, scale = 1, rotation = 0} = desktopFeature.hero?.[desktop ? 'desktop' : 'mobile'] || {};
  img.style.setProperty('--feature-x', `${x}%`);
  img.style.setProperty('--feature-y', `${y}%`);
  img.style.setProperty('--feature-scale', Math.max(1, scale));
  img.style.setProperty('--feature-rotation', `${rotation}deg`);
  const prefix = desktop ? 'desktop' : 'mobile';
  document.querySelector(`#${prefix}-hero-meta`).textContent = ['Featured object', distanceLabel(desktopFeature.distance)].filter(Boolean).join(' · ');
  document.querySelector(`#${prefix}-hero-title`).textContent = [desktopFeature.title, desktopFeature.designation, desktopFeature.version].filter(Boolean).join(' · ');
  document.querySelector(`#${prefix}-hero-acquisition`).textContent = [integrationLabel(desktopFeature), desktopFeature.imagingType].filter(Boolean).join(' · ');
  caption.setAttribute('aria-label', `View ${[desktopFeature.title, desktopFeature.version].filter(Boolean).join(' · ')}`);
  img.src = `assets/images/thumbnails/${desktopFeature.image}.webp`;
  img.decode().then(() => { img.classList.add('is-ready'); caption.hidden = false; })
    .catch(() => { delete img.dataset.requested; });
}
desktopMedia.addEventListener('change', prepareFeaturedHero);
prepareFeaturedHero();
function openFeaturedHero() {
  featuredViewer = true;
  showImage(portfolio.indexOf(desktopFeature)); lightbox.showModal(); document.body.classList.add('viewer-open'); requestAnimationFrame(fitImage);
}
desktopHeroCaption.addEventListener('click', openFeaturedHero);
mobileHeroCaption.addEventListener('click', openFeaturedHero);
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.previous').addEventListener('click', () => navigate(-1));
document.querySelector('.next').addEventListener('click', () => navigate(1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', () => {
  imageRequest++; directViewer = false; viewerImage.removeAttribute('src'); document.body.classList.remove('viewer-open'); resetView();
  const url = new URL(location.href);
  if (url.searchParams.has('object') || url.searchParams.has('revision')) {
    url.searchParams.delete('object'); url.searchParams.delete('revision'); history.replaceState(history.state, '', url);
  }
});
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
// Direct links do not add a history entry: Back returns to the referring page.
const directParams = new URLSearchParams(location.search);
const directObject = directParams.get('object'), directRevision = directParams.get('revision');
const directIndex = portfolioObjects.findIndex(object => object.id === directObject);
if (directIndex !== -1 && (!directRevision || portfolioObjects[directIndex].revisions.some(revision => revision.id === directRevision))) {
  featuredViewer = true; showImage(directIndex, directRevision || portfolioObjects[directIndex].primaryRevision);
  directViewer = true;
  lightbox.showModal(); document.body.classList.add('viewer-open'); requestAnimationFrame(fitImage);
}
