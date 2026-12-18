export function requestFor(text, current) {
  const service=/battery/i.test(text)?"Battery check":/tire|tyre/i.test(text)?"Tire rotation":/inspect/i.test(text)?"Annual inspection":current;
  const target=/complain|issue|refund|unhappy|delay|charg(ed|e\b)|bill|invoice|extra|problem|advisor|case|\$165/i.test(text)?"complaint":
    /book|schedule|appointment|slot|visit|find a time/i.test(text)?"booking":
    /service|cost|price|inspect|battery|tires?|tyres?|maintenance/i.test(text)?"lookup":null;
  return {target,service};
}
export function daysFor(site) {
  const now=new Date();
  return Array.from({length:7},(_,i)=>{
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i+1);
    const day=d.getDay();
    return {label:d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"}),
      slots:day===0?[]:[["9:00 AM","11:30 AM"],["1:00 PM","3:30 PM"],["8:30 AM","2:00 PM"]][(day+Number(site==="Westside"))%3]};
  });
}
