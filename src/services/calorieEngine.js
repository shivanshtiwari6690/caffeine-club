import { MENU_ITEMS } from '../data/menuData.js';

const normalize = text => String(text).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const stop = new Set(['the','and','with','club','caffeine','classic','artisan','signature','hot','iced','cold','fresh','our','a','an','in','of','how','many','calories','calorie','kcal','does','have','is','are','drink','dish','food','please','tell','me','what','for','about']);
const singular = w => w.endsWith('ies') ? w.slice(0,-1) : w.endsWith('s') && w.length>4 ? w.slice(0,-1) : w;
const terms = name => normalize(name).split(' ').filter(w => w.length > 2 && !stop.has(w)).map(singular);
const items = () => MENU_ITEMS.filter(item => Number.isFinite(item.calories));
const disclaimer = 'These are demo estimates per serving; preparation and customization may change calories.';

export function calorieAnswer(question) {
  const q = normalize(question);
  if (!/\b(calorie|calories|kcal|kilocalories|caloric)\b/.test(q) && !/\bunder \d{2,4}\b/.test(q)) return null;
  const list = items();
  const budget = q.match(/\b(?:under|below|less than) (\d{2,4})\b/);
  if (budget) {
    const found = list.filter(i => i.calories < Number(budget[1])).sort((a,b)=>a.calories-b.calories).slice(0,8);
    return found.length ? `Menu items under ${budget[1]} kcal (estimated):\n${found.map(i=>`• ${i.name}: ~${i.calories} kcal`).join('\n')}\n\n${disclaimer}` : `No listed items are estimated under ${budget[1]} kcal.`;
  }
  const scores = list.map(item => {
    const name = normalize(item.name);
    const tokens = terms(item.name);
    const qwords=q.split(' ').map(singular);
    const hits = tokens.filter(t => qwords.includes(t)).length;
    const full = q.includes(name) ? 100 : 0;
    return {item, score: full + (tokens.length ? hits / tokens.length * 10 : 0), hits};
  }).filter(v=>v.hits>0 || v.score>=100).sort((a,b)=>b.score-a.score);
  const selected = scores.filter(s=>s.score >= Math.max(1,scores[0]?.score * 0.55)).map(s=>s.item);
  if (/\b(compare|versus|vs|between|and)\b/.test(q) && selected.length>=2) {
    return `${selected.slice(0,4).map(i=>`${i.name}: ~${i.calories} kcal`).join('\n')}\n\n${disclaimer}`;
  }
  if (selected.length && !/\b(lowest|fewest|highest|most)\b/.test(q)) {
    const best=scores[0];
    const tied=scores.filter(s=>s.score===best.score);
    if(tied.length>1 && best.score<100) return `Which item do you mean? ${tied.slice(0,5).map(s=>s.item.name).join(', ')}. Please specify the exact menu item.`;
    return `${best.item.name} has approximately ${best.item.calories} kcal per serving. ${disclaimer}`;
  }
  if (/\b(lowest|fewest|highest|most)\b/.test(q)) {
    const subset = /\b(coffee|drink|beverage|latte)\b/.test(q) ? list.filter(i=>['coffee','cold','drinks'].includes(i.filterGroup) || /coffee|latte|matcha|brew|espresso|americano/i.test(i.category+' '+i.name)) : /\b(dessert|cake|sweet)\b/.test(q) ? list.filter(i=>/dessert|bakery/i.test(i.category)) : list;
    if(!subset.length) return 'I do not have calorie data for that category.';
    const ascending=!/\b(highest|most)\b/.test(q);
    const item=[...subset].sort((a,b)=>ascending?a.calories-b.calories:b.calories-a.calories)[0];
    return `${item.name} is the ${ascending?'lowest':'highest'}-calorie listed option in that category at approximately ${item.calories} kcal per serving. ${disclaimer}`;
  }
  return 'Tell me the exact Caffeine Club dish or drink name and I will check its estimated calories. I cannot invent values for unlisted items.';
}
