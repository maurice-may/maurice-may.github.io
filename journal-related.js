// Resolve labels and thumbnails from the same portfolio data used by the homepage.
document.querySelectorAll('.related-photographs a[data-object]').forEach(link => {
  const object = portfolioObjects.find(item => item.id === link.dataset.object);
  const revision = object && object.revisions.find(item => item.id === (link.dataset.revision || object.primaryRevision));
  if (!revision) return;
  const item = projectRevision(object, revision.id);
  const image = document.createElement('img');
  image.src = `../../assets/images/thumbnails/${item.image}.webp`;
  image.alt = ''; image.loading = 'lazy'; image.decoding = 'async';
  const text = document.createElement('span');
  const title = document.createElement('strong'); title.textContent = [object.title, object.designation].filter(Boolean).join(' · ');
  const metadata = document.createElement('span'); metadata.textContent = [item.version, integrationLabel(item)].filter(Boolean).join(' · ');
  text.append(title, metadata); link.replaceChildren(image, text);
});
