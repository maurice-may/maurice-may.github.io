// Pure accounting: never infer a shared acquisition from a processing revision.
function calculatePortfolioStatistics(objects) {
  const datasets = new Map(), conflicts = new Set(), categories = new Map();
  let incompleteTime = false, incompleteFrames = false;
  const positive = n => Number.isFinite(n) && n > 0;
  function classify(group, revision) {
    const text = String(group.imagingType || group.filter || revision.imagingType || revision.filters || '').toLowerCase();
    const dual = /dualband|dual.band|l-extreme/.test(text), broad = /broadband|uv\/ir cut/.test(text);
    if (dual && broad) return 'Unknown';
    if (dual) return 'Dualband';
    if (broad) return 'Broadband';
    return 'Unknown';
  }
  function add(record) {
    const previous = datasets.get(record.id);
    if (!previous) { datasets.set(record.id, record); return; }
    const keys = ['objectId', 'seconds', 'frames', 'type', 'estimatedTime', 'estimatedFrames', 'rawFrames', 'rawExposure', 'frameEstimate', 'exposureEstimate', 'framesRange'];
    if (keys.some(key => previous[key] != null && record[key] != null && previous[key] !== record[key])) {
      conflicts.add(record.id); incompleteTime = true; incompleteFrames = true;
      return;
    }
    keys.forEach(key => { if (previous[key] == null) previous[key] = record[key]; });
  }
  for (const object of objects) {
    categories.set(object.category, (categories.get(object.category) || 0) + 1);
    if (/lunar|planetary photography/i.test(object.category || '') || object.revisions.every(r => /lunar|planetary lucky/i.test(r.technique || ''))) continue;
    for (const revision of object.revisions) {
      const groups = (revision.exposureGroups || []).filter(g => !g.isCalibration && !/\b(calibration|dark|bias|flat)\b/i.test(g.frameType || g.type || ''));
      const hasCalibration = groups.length !== (revision.exposureGroups || []).length;
      const override = positive(revision.integrationSeconds) ? revision.integrationSeconds : null;
      const ambiguousOverride = override && (groups.length > 1 || hasCalibration);
      const aggregateOverride = ambiguousOverride && !hasCalibration && object.revisions.length === 1;
      if (aggregateOverride) add({id:revision.datasetId || `unidentified:${object.id}:${revision.id}:total`, objectId:object.id, seconds:override, frames:null, type:classify({}, revision), estimatedTime:!!revision.integrationEstimated, estimatedFrames:null});
      else if (ambiguousOverride) incompleteTime = true;
      if (!groups.length) {
        if (override && !hasCalibration && (revision.datasetId || object.revisions.length === 1)) {
          add({id:revision.datasetId || `unidentified:${object.id}:${revision.id}:total`, objectId:object.id, seconds:override, frames:null, type:classify({}, revision), estimatedTime:!!revision.integrationEstimated, estimatedFrames:null});
        } else incompleteTime = true;
        incompleteFrames = true;
        continue;
      }
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        if (!group.datasetId && object.revisions.length > 1) { incompleteTime = true; incompleteFrames = true; continue; }
        const id = group.datasetId || `unidentified:${object.id}:${revision.id}:${i + 1}`;
        const frames = positive(group.frames) && !group.framesEstimated ? group.frames : null;
        let seconds = null, estimatedTime = null;
        if (!ambiguousOverride && override && groups.length === 1) { seconds = override; estimatedTime = !!revision.integrationEstimated; }
        else if (!override && positive(group.integrationSeconds)) { seconds = group.integrationSeconds; estimatedTime = !!group.integrationEstimated; }
        else if (!override && positive(group.frames) && positive(group.seconds) && !group.framesEstimated && !group.secondsEstimated) { seconds = group.frames * group.seconds; estimatedTime = false; }
        if (seconds === null && !aggregateOverride) incompleteTime = true;
        if (frames === null) incompleteFrames = true;
        add({id, objectId:object.id, seconds, frames, type:classify(group, revision), estimatedTime, estimatedFrames:frames === null ? null : false, rawFrames:group.frames ?? null, rawExposure:group.seconds ?? null, frameEstimate:group.frames != null ? !!group.framesEstimated : null, exposureEstimate:group.seconds != null ? !!group.secondsEstimated : null, framesRange:group.framesRange ? JSON.stringify(group.framesRange) : null});
      }
    }
  }
  const included = [...datasets.values()].filter(item => !conflicts.has(item.id));
  const sum = (items, key) => items.reduce((total, item) => total + (item[key] || 0), 0);
  const integration = sum(included, 'seconds'), frames = sum(included, 'frames');
  const byType = Object.fromEntries(['Broadband', 'Dualband'].map(type => [type, sum(included.filter(item => item.type === type), 'seconds')]));
  return {objects:objects.length, revisions:objects.reduce((sum, object) => sum + object.revisions.length, 0), integration, frames, byType, categories:[...categories], datasets:[...datasets.values()], conflicts:[...conflicts], incompleteTime, incompleteFrames, estimatedTime:included.some(item => item.seconds && item.estimatedTime), estimatedByType:Object.fromEntries(['Broadband','Dualband'].map(type => [type, included.some(item => item.type === type && item.seconds && item.estimatedTime)])), unclassified:included.some(item => item.seconds && item.type === 'Unknown')};
}
