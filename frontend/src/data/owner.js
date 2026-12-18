export function tripPlan(km,range,soc){
  const demand=km/range*100;
  const stops=Math.max(0,Math.ceil((demand+10-soc)/70));
  return {stops,end:Math.round(soc+70*stops-demand)};
}
export function payment(amount,months){
  const rate=.06/12;
  return amount*rate/(1-(1+rate)**-months);
}
