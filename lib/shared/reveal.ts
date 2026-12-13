/**
 * The one script behind the scroll reveals (components/ui/motion.tsx). It runs
 * inline in the server HTML, before first paint, and does three things:
 *
 * 1. Sets `data-reveal` on <html>. Only then does CSS hide not-yet-shown
 *    blocks, so without this script (crawlers, JavaScript off, a failed load)
 *    every block is simply visible.
 * 2. Watches every `[data-animate]` element, including ones added later by
 *    client-side navigation, and marks it `data-shown` the first time it comes
 *    into view, which starts its CSS animation. Each plays once.
 * 3. Skips all of it for visitors who ask for reduced motion.
 *
 * Threshold 0 with a -60px bottom margin: a block starts once its top edge is
 * 60px inside the viewport, however tall it is.
 */
export const REVEAL_BOOT = `(function(){try{var d=document.documentElement;if(!("IntersectionObserver" in window)||!("MutationObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-reveal","");var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){if(es[i].isIntersecting){es[i].target.setAttribute("data-shown","");io.unobserve(es[i].target)}}},{rootMargin:"0px 0px -60px 0px",threshold:0});var watch=function(n){if(n.nodeType!==1)return;if(n.hasAttribute("data-animate")&&!n.hasAttribute("data-shown"))io.observe(n);var l=n.querySelectorAll("[data-animate]:not([data-shown])");for(var i=0;i<l.length;i++)io.observe(l[i])};new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++)watch(a[j])}}).observe(d,{childList:true,subtree:true});watch(d)}catch(e){document.documentElement.removeAttribute("data-reveal")}})();`;
