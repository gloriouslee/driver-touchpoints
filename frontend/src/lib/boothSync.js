import { useCallback, useEffect, useRef, useState } from "react";

export function readSession(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
}
export function remember(key, value) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
  } catch { /* Browsers blocking storage can still run a single live session. */ }
}
export function visitorSecret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), b=>b.toString(16).padStart(2,"0")).join("");
}
export async function post(route,body={},signal) {
  let result;
  const controller = new AbortController();
  const cancel = ()=>controller.abort();
  const timer = setTimeout(cancel,signal?14000:6000);
  signal?.addEventListener("abort",cancel);
  try {
    result = await fetch("/room/"+route,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify(body),signal:controller.signal});
  } catch {
    throw Error("Display unreachable. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort",cancel);
  }
  if (result.status===401) throw Error("Check the presenter code.");
  if (result.status===429) throw Error("The room is busy. Try again or explore independently.");
  if (result.status===403 || result.status===410) throw Object.assign(Error("This session has ended."),{expired:true});
  if (result.status===404) throw Error("Session unavailable. Check the selected visitor and the booth server.");
  if ((!result.ok && result.status!==409) || !result.headers.get("content-type")?.includes("application/json"))
    throw Error("Connected mode is unavailable. Try again or start an independent tour.");
  const data=await result.json();
  if ((route.endsWith("/status") || route.endsWith("/join")) && !Number.isInteger(data.version)) {
    throw Object.assign(Error("Restart the local booth server to load this version."),{expired:true});
  }
  return data;
}

export function useRoom(id, auth) {
  const [snapshot,setSnapshot] = useState(null);
  const [offline,setOffline] = useState(false);
  const [expired,setExpired] = useState(false);
  const accept = useCallback(next => {
    setSnapshot(old => old && old.version>=next.version ? old : next);
  },[]);
  useEffect(()=>{
    if (!id || !auth) return;
    const controller=new AbortController();
    let timer;
    let since;
    let delay=400;
    async function read(){
      try {
        const response=await post(id+(auth.admin?"/status":"/sync"),{...auth,since},controller.signal);
        if (controller.signal.aborted) return;
        since=response.version;
        accept(response);
        setOffline(false);
        delay=400;
        timer=setTimeout(read,response.pollAfter || 20);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.expired) return setExpired(error.message);
        setOffline(true);
        timer=setTimeout(read,delay);
        delay=Math.min(4000,delay*2);
      }
    }
    read();
    return ()=>{clearTimeout(timer);controller.abort();};
  },[id,auth,accept]);
  return {snapshot,offline,expired,accept};
}

// Prevent double-taps from skipping the next screen, even on a fast local link.
export function useCommand() {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const locked=useRef(false);
  async function run(action) {
    if(locked.current)return;
    locked.current=true;
    setBusy(true);
    setError("");
    try {await action();}
    catch(e){setError(e.message);}
    finally{
      setTimeout(()=>{locked.current=false;setBusy(false);},350);
    }
  }
  return {busy,error,run};
}
