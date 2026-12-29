const TOTAL = 12;
const FREE_TABLE_COUNT = 7;
const REFRESH_MS = 30000;
let snapshot = null;

function createSnapshot() {
  const shuffled = Array.from({length: TOTAL}, (_,i)=>i+1);
  for (let i=shuffled.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  snapshot={tables:shuffled.slice(0,FREE_TABLE_COUNT).sort((a,b)=>a-b), time:Date.now()};
  return snapshot;
}

export function tableAvailabilityAnswer(question) {
  const q=String(question).toLowerCase();
  const relevant = /\b(table|tables|seating|seats)\b/.test(q) && /\b(empty|available|free|vacant|unoccupied|occupied|availability|open|seat|seating|table|tables)\b/.test(q);
  if (!relevant) return null;
  const current = !snapshot || Date.now()-snapshot.time>REFRESH_MS ? createSnapshot() : snapshot;
  const tableNum=q.match(/\btable\s*(?:no\.?|number|#)?\s*(\d{1,2})\b/);
  const note='This is simulated demo availability, not live occupancy. Please confirm with café staff.';
  if(tableNum) {
    const n=Number(tableNum[1]);
    if(n<1||n>TOTAL) return `Caffeine Club has demo tables numbered 1 to ${TOTAL}. ${note}`;
    return `In the current demo snapshot, table ${n} is ${current.tables.includes(n)?'shown as available':'not shown as available'}. ${note}`;
  }
  return `☕ Demo table availability: ${current.tables.length} of ${TOTAL} tables are shown as empty.\n\nAvailable tables: ${current.tables.join(', ')}.\n\n${note}`;
}
