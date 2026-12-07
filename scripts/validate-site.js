(async () => {
  const results = document.querySelector('#results'), status = document.querySelector('#status');
  let errors = 0, warnings = 0;
  function report(kind, message) {
    if (kind === 'error') errors++;
    if (kind === 'warning') warnings++;
    const li = document.createElement('li'); li.className = kind; li.textContent = `${kind.toUpperCase()}: ${message}`; results.append(li);
  }
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const objects = new Map(), imageChecks = [];
  for (const object of portfolioObjects) {
    if (!slug.test(object.id || '') || objects.has(object.id)) report('error', `Object ID '${object.id}' is invalid or duplicated.`);
    objects.set(object.id, object);
    if (!Array.isArray(object.revisions) || !object.revisions.length) { report('error', `${object.id}: add at least one revision.`); continue; }
    const revisions = new Set();
    for (const revision of object.revisions) {
      if (!slug.test(revision.id || '') || revisions.has(revision.id)) report('error', `${object.id}: revision ID '${revision.id}' is invalid or duplicated.`);
      revisions.add(revision.id);
      if (!Number.isInteger(revision.number) || revision.number < 1) report('error', `${object.id}/${revision.id}: revision number must be a positive integer.`);
      if (!revision.image || !/^[a-z0-9._-]+$/.test(revision.image)) { report('error', `${object.id}/${revision.id}: invalid image basename.`); continue; }
      for (const size of ['thumbnails', 'full']) {
        const path = `assets/images/${size}/${revision.image}.webp`;
        imageChecks.push(fetch(path, {method:'HEAD'}).then(response => { if (!response.ok) report('error', `Missing ${path} for ${object.id}/${revision.id}.`); }).catch(() => report('error', `Could not check ${path}.`)));
      }
      if (revision.datasetId && !slug.test(revision.datasetId)) report('error', `${object.id}/${revision.id}: invalid dataset ID '${revision.datasetId}'.`);
      if (revision.integrationSeconds && !(revision.exposureGroups || []).length && !revision.datasetId) report('warning', `${object.id}/${revision.id}: integration-only record has no stable dataset ID.`);
      (revision.exposureGroups || []).forEach(group => {
        if (group.datasetId && !slug.test(group.datasetId)) report('error', `${object.id}/${revision.id}: invalid dataset ID '${group.datasetId}'.`);
        if (!group.datasetId && !group.isCalibration && !/\b(calibration|dark|bias|flat)\b/i.test(group.frameType || group.type || '')) report('warning', `${object.id}/${revision.id}: light group has no stable dataset ID; shared acquisitions cannot be safely counted.`);
      });
    }
    if (!revisions.has(object.primaryRevision)) report('error', `${object.id}: primaryRevision '${object.primaryRevision}' does not match a revision.`);
  }
  await Promise.all(imageChecks);
  try {
    const stats = calculatePortfolioStatistics(portfolioObjects);
    stats.conflicts.forEach(id => report('error', `Conflicting acquisition metadata for dataset '${id}'; correct all references before publishing.`));
    if (![stats.integration, stats.frames].every(value => Number.isFinite(value) && value >= 0)) report('error', 'Acquisition totals are invalid.');
    const fixture = [{id:'test',category:'Galaxies',revisions:[{id:'one',imagingType:'Broadband',exposureGroups:[{datasetId:'test-shared',frames:2,seconds:10}]},{id:'two',imagingType:'Broadband',exposureGroups:[{datasetId:'test-shared',frames:2,seconds:10},{datasetId:'test-new',frames:1,seconds:20}]}]}];
    const accounting = calculatePortfolioStatistics(fixture);
    if (accounting.integration !== 40 || accounting.frames !== 3 || accounting.conflicts.length) report('error', 'Shared dataset accounting failed its independent fixture.');
    else report('success', `Statistics calculated: ${stats.objects} objects, ${stats.revisions} revisions; shared-dataset fixture passed.`);
  } catch (error) { report('error', `Statistics could not be calculated: ${error.message}`); }
  try {
    const response = await fetch('journal/index.json', {cache:'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const notes = await response.json();
    if (!Array.isArray(notes)) throw new Error('index must be an array');
    const ids = new Set(), slugs = new Set(); let publishedCount = 0;
    for (const note of notes) {
      if (!note || note.published !== true) { report('error', 'The public journal index contains an unpublished or invalid entry.'); continue; }
      publishedCount++;
      if (!slug.test(note.id || '') || ids.has(note.id)) report('error', `Invalid or duplicate article ID '${note.id}'.`); ids.add(note.id);
      if (!slug.test(note.slug || '') || slugs.has(note.slug)) { report('error', `Invalid or duplicate article slug '${note.slug}'.`); continue; } slugs.add(note.slug);
      for (const key of ['relatedObjects', 'relatedRevisions']) {
        const refs = note[key];
        if (!Array.isArray(refs) || refs.some(ref => typeof ref !== 'string')) { report('error', `${note.id}: ${key} must be a list of IDs.`); continue; }
        if (new Set(refs).size !== refs.length) report('error', `${note.id}: duplicate ${key} relationship.`);
        for (const ref of refs) {
          const parts = ref.split(':'), object = objects.get(parts[0]);
          if (!object || (key === 'relatedObjects' && parts.length !== 1) || (key === 'relatedRevisions' && (parts.length !== 2 || !object.revisions.some(r => r.id === parts[1])))) report('error', `${note.id}: unknown ${key} reference '${ref}'.`);
        }
      }
      try { const page = await fetch(`journal/${encodeURIComponent(note.slug)}/`, {method:'HEAD',cache:'no-store'}); if (!page.ok) report('error', `${note.id}: article page journal/${note.slug}/ is missing.`); }
      catch { report('error', `${note.id}: article URL could not be checked.`); }
    }
    report('success', `Checked ${publishedCount} published journal entries.`);
  } catch (error) { report('error', `Cannot validate the journal index: ${error.message}. Use the local HTTP server.`); }
  if (!errors) report('success', 'Portfolio IDs, referenced assets and journal index passed the checks above.');
  report('warning', 'Also inspect Git staging and ignored private folders as described in the README; this browser check cannot inspect Git history or unindexed files.');
  status.textContent = `${errors} error(s), ${warnings} warning(s). ${errors ? 'Correct errors before deployment.' : 'Review warnings and preview the affected content.'}`;
  status.className = errors ? 'error' : 'success';
})();
