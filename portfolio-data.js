// Add a metadata entry and use the converter's output basename as image.
// Acquisition: seconds for exposure and integration; each exposureGroups entry is one light-frame session.
// Set integrationSeconds only for a known independent total; integrationEstimated marks an estimate.
// Estimate individual group values with framesEstimated/secondsEstimated; ranges use integrationRange and framesRange.
const broadband = 'Daystar UV/IR Cut · 2-inch';
const dualband = 'Optolong L-eXtreme · 2-inch';
// Stable object IDs and revision IDs are used independently of image filenames.
// Change primaryRevision to select the gallery, viewer and desktop feature photograph.
const portfolioObjects = [
  {id:'ic63', primaryRevision:'01', title:'Ghost of Cassiopeia', designation:'IC 63', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'550 light-years', revisions:[{id:'01', number:1, image:'ic63', exposureGroups:[{datasetId:'ic63-lights-01', imagingType:'Dualband', frames:36, seconds:300}], filters:dualband, imagingType:'H-alpha only', processing:'H-alpha extracted from dualband (H-alpha and OIII) acquisition.'}]},
  {id:'ic1805', primaryRevision:'01', title:'Heart Nebula', designation:'IC 1805', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 7,500 light-years', description:'A cloud of ionized gas and dust surrounding young stars in the Milky Way.', revisions:[{id:'01', number:1, image:'ic1805_hoo',
    exposureGroups:[{datasetId:'ic1805-lights-01', frames:240, seconds:15}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}]},
  {id:'ic1848', primaryRevision:'01', title:'Soul Nebula', designation:'IC 1848', category:'Emission Nebulae', type:'Emission nebula and star cluster', constellation:'Cassiopeia', distance:'Approximately 7,500 light-years', description:'A star-forming region of glowing gas and young stars, neighbouring the Heart Nebula.', revisions:[{id:'01', number:1, image:'neuedarks', thumbnail:{x:5, y:-6, scale:1.15},
    integrationSeconds:3600, integrationEstimated:true, exposureGroups:[{datasetId:'ic1848-lights-01', frames:20, framesEstimated:true, seconds:180, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'With autoguiding'}]},
  {id:'m27', primaryRevision:'01', title:'Dumbbell Nebula', designation:'M27', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Vulpecula', distance:'Approximately 1,300 light-years', description:'A shell of gas shed by a dying star, illuminated by its hot central remnant.', revisions:[{id:'01', number:1, image:'m27-kontrast',
    integrationSeconds:60, integrationEstimated:true, exposureGroups:[{datasetId:'m27-lights-01', frames:12, framesEstimated:true, seconds:5}], filters:broadband, imagingType:'Broadband'}]},
  {id:'m31', primaryRevision:'01', title:'Andromeda Galaxy', designation:'M31', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 2.5 million light-years', description:'The nearest large spiral galaxy to the Milky Way, seen across intergalactic space.', revisions:[{id:'01', number:1, image:'m31', exposureGroups:[{datasetId:'m31-lights-01', frames:1, seconds:180}], filters:broadband, imagingType:'Broadband'}]},
  {id:'m33', primaryRevision:'ha-enhanced', title:'Triangulum Galaxy', designation:'M33', category:'Galaxies', type:'Spiral galaxy', constellation:'Triangulum', distance:'Approximately 2.7 million light-years', description:'A nearby spiral galaxy in the Local Group, rich in star-forming regions.', revisions:[
    {id:'broadband-drizzle', number:1, image:'m33_3', version:'Broadband · 2× Drizzle', exposureGroups:[{datasetId:'m33-broadband', frames:60, seconds:180}], filters:broadband, imagingType:'Broadband', processing:'2× Drizzle'},
    {id:'ha-enhanced', number:2, revisionDescription:'A nearby spiral galaxy in the Local Group, with star-forming regions enhanced by additional H-alpha signal.', image:'m33-h-alpha-enhanced', version:'H-alpha Enhanced · No Drizzle',
    exposureGroups:[{datasetId:'m33-broadband', filter:'Broadband · Daystar UV/IR Cut', frames:60, seconds:180}, {datasetId:'m33-dualband', filter:'Dualband (H-alpha + OIII) · Optolong L-eXtreme', frames:6, seconds:300}], lightFrames:66,
    filters:'Daystar UV/IR Cut (broadband); Optolong L-eXtreme (dualband: H-alpha + OIII)', imagingType:'Broadband + Dualband (H-alpha signal used)',
    date:'Broadband: previous session, exact date unknown; dualband: December 1, 2026',
    processing:'Original non-drizzled broadband dataset (shared with the Broadband · 2× Drizzle version), enhanced with only the H-alpha signal from the additional dualband capture. No Drizzle.'}
  ]},
  {id:'m13', primaryRevision:'01', title:'Hercules Globular Cluster', designation:'M13', category:'Globular Clusters', type:'Globular cluster', constellation:'Hercules', distance:'Approximately 25,000 light-years', description:'A densely packed, ancient cluster of hundreds of thousands of stars orbiting the Milky Way.', revisions:[{id:'01', number:1, image:'m13', integrationSeconds:60, exposureGroups:[{datasetId:'m13-lights-01', frames:12, framesEstimated:true, seconds:5, secondsEstimated:true}], filters:broadband, imagingType:'Broadband'}]},
  {id:'m45', primaryRevision:'01', title:'Pleiades', designation:'M45', category:'Reflection Nebulae and Star Clusters', type:'Open star cluster and reflection nebula', constellation:'Taurus', distance:'Approximately 440 light-years', description:'Young stars shine through interstellar dust that reflects their blue light.', revisions:[{id:'01', number:1, image:'third_m45', exposureGroups:[{datasetId:'m45-lights-01', frames:10, seconds:180}], filters:broadband, imagingType:'Broadband'}]},
  {id:'m57', primaryRevision:'01', title:'Ring Nebula', designation:'M57', category:'Planetary Nebulae', type:'Planetary nebula', constellation:'Lyra', distance:'Approximately 2,500 light-years', description:'An expanding shell of gas illuminated by the hot remnant of a Sun-like star.', revisions:[{id:'01', number:1, image:'m57.2', integrationRange:[600,900], exposureGroups:[{datasetId:'m57-lights-01', framesRange:[30,45], seconds:20}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}]},
  {id:'moon', primaryRevision:'01', title:'Mineral Moon', designation:'', category:'Lunar Photography', type:'Natural satellite', constellation:'', distance:'Approximately 384,400 km', description:'Subtle colours across the lunar surface reveal differences in the composition of its rocks.', revisions:[{id:'01', number:1, image:'grau', capturedFrames:5000, exposureSeconds:.003, stackingPercent:85, stackedFrames:4250, filters:broadband, imagingType:'Broadband', technique:'Lunar lucky imaging'}]},
  {id:'ngc281', primaryRevision:'01', title:'Pacman Nebula', designation:'NGC 281', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cassiopeia', distance:'Approximately 9,500 light-years', description:'A star-forming cloud with dark dust silhouetted against glowing hydrogen.', revisions:[{id:'01', number:1, image:'ngc281-pacman', datasetId:'ngc281-lights-01', thumbnail:{x:5, y:-6, scale:1.15}, integrationSeconds:19800, integrationEstimated:true, filters:dualband, imagingType:'Dualband', bandpass:'H-alpha + OIII'}]},
  {id:'ngc891', primaryRevision:'01', title:'Silver Sliver Galaxy', designation:'NGC 891', category:'Galaxies', type:'Spiral galaxy', constellation:'Andromeda', distance:'Approximately 30 million light-years', description:'An edge-on spiral galaxy bisected by a prominent lane of interstellar dust.', revisions:[{id:'01', number:1, image:'ngc891.2', integrationSeconds:1200, integrationEstimated:true, exposureGroups:[{datasetId:'ngc891-lights-01', frames:150, framesEstimated:true, seconds:8, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}]},
  {id:'ngc6888', primaryRevision:'01', title:'Crescent Nebula', designation:'NGC 6888', category:'Emission Nebulae', type:'Emission nebula', constellation:'Cygnus', distance:'Approximately 5,000 light-years', description:'Stellar winds from a massive Wolf–Rayet star shape a glowing shell of gas.', revisions:[{id:'01', number:1, image:'ngc6888-revision', integrationSeconds:2400, exposureGroups:[{datasetId:'ngc6888-lights-01', frames:120, framesEstimated:true, seconds:20, secondsEstimated:true}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}]},
  {id:'ngc6992', primaryRevision:'01', title:'Eastern Veil Nebula', designation:'NGC 6992', category:'Supernova Remnants', type:'Supernova remnant', constellation:'Cygnus', distance:'Approximately 2,400 light-years', description:'Delicate filaments mark part of the expanding debris of an ancient stellar explosion.', revisions:[{id:'01', number:1, image:'finalngc6992.2', thumbnail:{x:6, y:-6, scale:1.16}, hero:{desktop:{x:50, y:50, scale:1.16, rotation:3}, mobile:{x:35, y:50}}, exposureGroups:[{datasetId:'ngc6992-lights-01', frames:60, seconds:180}], filters:dualband, imagingType:'Dualband / Narrowband', bandpass:'H-alpha + OIII · 7 nm'}]},
  {id:'ngc7331', primaryRevision:'01', title:'Spiral Galaxy', designation:'NGC 7331', category:'Galaxies', type:'Spiral galaxy', constellation:'Pegasus', distance:'Approximately 40 million light-years', description:'A spiral galaxy accompanied in the sky by more distant background galaxies.', revisions:[{id:'01', number:1, image:'ngc7331.3', integrationSeconds:1800, integrationEstimated:true, exposureGroups:[{datasetId:'ngc7331-lights-01', frames:180, framesEstimated:true, seconds:10}], filters:broadband, imagingType:'Broadband', guiding:'Without autoguiding'}]}
];
// Existing presentation code consumes a projection of each object's configured primary revision.
function projectRevision(object, revisionId = object.primaryRevision) {
  const revision = object.revisions.find(item => item.id === revisionId);
  if (!revision) throw new Error('Invalid primary revision for ' + object.id);
  return {date:'', integrationSeconds:null, lightFrames:null, exposureSeconds:null, exposureGroups:[], nights:null, telescope:'', camera:'', mount:'', filters:'', processing:'', ...object, ...revision, id:object.id, revisionId:revision.id, description:object.description};
}
const portfolio = portfolioObjects.map(object => projectRevision(object));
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
