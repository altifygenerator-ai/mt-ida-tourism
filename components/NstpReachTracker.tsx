"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Counts only anonymized, deduplicated first-party pageviews and exact
// recorded links to businesses listed in our shared Natural State directory.
// This does not track sales, bookings, or identifiable visitor profiles.
const endpoint = "https://www.naturalstatetourismproject.org/api/directory/metrics";
function report(payload: Record<string, string | number>) {
  fetch(endpoint, { method: "POST", mode: "cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload), keepalive: true,
    credentials: "omit"
  }).catch(() => {});
}

export default function NstpReachTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) report({ event: "site_view", path: pathname });
  }, [pathname]);
  useEffect(() => {
    function recordExternalClick(event: MouseEvent) {
      if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1) || !(event.target instanceof Element)) return;
      const anchor = event.target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      try {
        const url = new URL(anchor.href, window.location.href);
        if (anchor.closest('[data-nstp-sponsor="river_view_home_ad"]')) {
          if (url.protocol === "https:" && url.hostname.replace(/^www\./, "") === "riverviewcabins-canoes.com") {
            report({ measurement_version: 2, event: "website_click", href: url.href, path: window.location.pathname, placement: "river_view_home_ad" });
          }
          return;
        }
        const listing=anchor.closest<HTMLElement>("[data-nstp-business-name]");
        const business_name=listing?.dataset.nstpBusinessName;
        if(url.protocol==="tel:"){
          if(business_name)report({measurement_version:2,event:"phone_click",href:url.href,business_name,path:window.location.pathname,placement:"city-listed-card"});
          return;
        }
        if (!["https:", "http:"].includes(url.protocol) ||
          url.hostname.replace(/^www\./, "") === window.location.hostname.replace(/^www\./, "")) return;
        // The directory backend matches this exact destination against an active
        // business in the current city. Unmatched or ambiguous links are ignored.
        report({ event: "website_click", href: url.href,
          placement: "city-guide-external" });
        // V2 reporting remains distinct from the legacy event stream. The server
        // only accepts exact official listing destinations/registered page paths.
        report({measurement_version:2,event:"website_click",href:url.href,...(business_name?{business_name}:{}),path:window.location.pathname,placement:"city-listed-card"});
      } catch {}
    }
    document.addEventListener("click", recordExternalClick, true);
    document.addEventListener("auxclick", recordExternalClick, true);
    return () => {document.removeEventListener("click", recordExternalClick, true);document.removeEventListener("auxclick", recordExternalClick, true);};
  }, []);
  // First-party sponsored placement measurement. Keep all existing Vercel
  // analytics unchanged; the reporting endpoint verifies the server-side placement.
  useEffect(()=>{
    if(!pathname)return;
    let timer:ReturnType<typeof setTimeout>|undefined, visible=false, sent=false;
    const stop=()=>{if(timer!==undefined)clearTimeout(timer);timer=undefined;};
    const reportWhenVisible=(event:"listing_impression"|"spotlight_view",placement:string)=>{
      stop();if(sent||!visible||document.visibilityState!=="visible")return;
      timer=setTimeout(()=>{if(!sent&&visible&&document.visibilityState==="visible"){
        sent=true;report({measurement_version:2,event,path:pathname,placement});
      }},1000);
    };
    if(pathname==="/river-view-cabins"){
      visible=true;const watch=()=>reportWhenVisible("spotlight_view","river_view_spotlight");
      watch();document.addEventListener("visibilitychange",watch);
      return()=>{stop();document.removeEventListener("visibilitychange",watch);};
    }
    if(pathname!=="/"||typeof IntersectionObserver==="undefined")return;
    const card=document.querySelector('[data-nstp-sponsor="river_view_home_ad"]');if(!card)return;
    const watch=()=>reportWhenVisible("listing_impression","river_view_home_ad");
    const observer=new IntersectionObserver(([entry])=>{visible=Boolean(entry?.isIntersecting&&entry.intersectionRatio>=0.5);watch();},{threshold:[0,0.5]});
    observer.observe(card);document.addEventListener("visibilitychange",watch);
    return()=>{stop();observer.disconnect();document.removeEventListener("visibilitychange",watch);};
  },[pathname]);
  useEffect(()=>{
    if(!pathname||typeof IntersectionObserver==="undefined")return;
    const nodes=new Map<Element,{visible:boolean,timer?:ReturnType<typeof setTimeout>}>();
    const recorded=new WeakSet<Element>();
    const stop=(obj:{timer?:ReturnType<typeof setTimeout>})=>{if(obj.timer!==undefined)clearTimeout(obj.timer);obj.timer=undefined;};
    const maybeRecord=(element:Element,state:{visible:boolean,timer?:ReturnType<typeof setTimeout>})=>{
      stop(state);if(!state.visible||document.visibilityState!=="visible"||recorded.has(element))return;
      state.timer=setTimeout(()=>{
        const business_name=(element as HTMLElement).dataset.nstpBusinessName;
        if(state.visible&&element.isConnected&&business_name&&!recorded.has(element)&&document.visibilityState==="visible"){
          recorded.add(element);report({measurement_version:2,event:"listing_impression",business_name,path:pathname,placement:"city-listed-card"});
        }
      },1000);
    };
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){const state=nodes.get(entry.target);if(!state)continue;state.visible=entry.isIntersecting&&entry.intersectionRatio>=0.5;maybeRecord(entry.target,state);}},{threshold:[0,0.5]});
    const scan=()=>{for(const [element,state] of nodes)if(!element.isConnected){stop(state);observer.unobserve(element);nodes.delete(element);}
      document.querySelectorAll("[data-nstp-business-name]").forEach(element=>{if(!nodes.has(element)){nodes.set(element,{visible:false});observer.observe(element);}});
    };
    scan();const mutation=new MutationObserver(scan);mutation.observe(document.body,{childList:true,subtree:true});
    const visibility=()=>nodes.forEach((state,element)=>maybeRecord(element,state));document.addEventListener("visibilitychange",visibility);
    return()=>{nodes.forEach(stop);observer.disconnect();mutation.disconnect();document.removeEventListener("visibilitychange",visibility);};
  },[pathname]);
  return null;
}
