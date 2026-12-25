// Which files hold which days. A lesson page loads only what its day needs. Extend this list with each new batch.
const PARTS = [
  [2, 6, 'chapters-01', 'chapters-01.en'],
  [7, 26, 'chapters-02', 'chapters-02.en'],
  [27, 46, 'tasks-03', 'chapters-03'],
  [47, 56, 'tasks-04', 'chapters-04'],
  [57, 66, 'tasks-04', 'chapters-05'],
  [67, 76, 'tasks-06', 'chapters-06'],
  [77, 91, 'tasks-06', 'chapters-07'],
  [92, 103, 'tasks-08', 'chapters-08'],
  [104, 113, 'tasks-09', 'chapters-09'],
  [114, 123, 'tasks-09', 'chapters-10'],
  [124, 133, 'tasks-11', 'chapters-11'],
  [134, 143, 'tasks-11', 'chapters-12'],
  [144, 156, 'tasks-11', 'tasks-13', 'chapters-13'],
  [157, 168, 'tasks-11', 'tasks-13', 'chapters-14'],
  [169, 178, 'tasks-15', 'chapters-15'],
  [179, 188, 'tasks-15', 'chapters-16'],
  [189, 203, 'tasks-17', 'chapters-17'],
  [204, 213, 'chapters-18'],
  [214, 223, 'tasks-19', 'chapters-19'],
  [224, 233, 'tasks-19', 'chapters-20'],
  [234, 243, 'tasks-21', 'chapters-21'],
  [244, 256, 'tasks-21', 'chapters-22']];
// Review days take practice questions from these earlier days
const REVIEW = {90: [69, 77], 91: [67], 92: [27, 47], 93: [67, 77], 117: [7, 77], 118: [27, 47], 123: [67, 77, 92], 212: [7, 27, 47, 179], 213: [27, 47],
  234: [7, 77, 214], 235: [27, 47, 77, 214], 236: [67, 224], 244: [7, 27, 47, 67, 169, 179, 214, 224], 249: [7, 27, 47, 67, 169, 179, 214, 224]};
const LAST = PARTS[PARTS.length - 1][1];
const filesFor = d => [...new Set([...(REVIEW[d] || []), d].flatMap(x => PARTS.filter(p => x >= p[0] && x <= p[1]).flatMap(p => p.slice(2))))].map(f => f + '.js');
// Scripts added with async = false run in the order given
const loadAll = list => list.forEach(f => { const s = document.createElement('script'); s.async = false; s.src = f; document.body.append(s); });
