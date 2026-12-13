export class AppError extends Error{constructor(status,message){super(message);this.status=status}}
export function ensure(condition,status,message){if(!condition)throw new AppError(status,message)}
export const idEq=(a,b)=>String(a?._id??a)===String(b?._id??b);
export function pick(obj,keys){return Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]))}
export function dayKey(date=new Date(),zone='Asia/Karachi'){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date)}
export function localClock(date,zone){return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date)}
export function withinHours(org,start,end){const d=new Date(start),e=new Date(end);if(!Number.isFinite(+d)||!Number.isFinite(+e)||+e<=+d)return false;const weekday=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(new Intl.DateTimeFormat('en-US',{timeZone:org.timeZone,weekday:'short'}).format(d));return org.workingDays.includes(weekday)&&dayKey(d,org.timeZone)===dayKey(e,org.timeZone)&&localClock(d,org.timeZone)>=org.openingTime&&localClock(e,org.timeZone)<=org.closingTime}
export const transitions={WAITING:['CALLED','CANCELLED'],CALLED:['SERVING','NO_SHOW','CANCELLED'],SERVING:['COMPLETED'],CONFIRMED:['CHECKED_IN','CANCELLED','NO_SHOW'],CHECKED_IN:['SERVING','NO_SHOW','CANCELLED']};
export function assertTransition(from,to){ensure(transitions[from]?.includes(to),409,`Cannot change ${from} to ${to}`)}
export const mins=(a,b)=>Math.max(0,(new Date(b)-new Date(a))/60000);
export function estimateWait(ahead,bays,duration,remaining=[]){if(!bays)return null;const free=Array.from({length:bays},(_,i)=>Math.max(0,remaining[i]??0));for(let i=0;i<ahead;i++){const j=free.indexOf(Math.min(...free));free[j]+=duration}return Math.ceil(Math.min(...free))}
export function csvCell(x){let s=String(x??'');if(/^[\s]*[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export function avg(a){return a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):0}
