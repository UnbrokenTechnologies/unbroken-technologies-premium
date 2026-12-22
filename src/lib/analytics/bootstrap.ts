import { analyticsIds } from './ids';

// Initialize the vendor queues before hydration. Keep Clarity recording from
// startup; let Google's larger libraries download after the critical render,
// or immediately on user interaction. No event is intentionally dropped.
export function buildAnalyticsBootstrap(input: Parameters<typeof analyticsIds>[0]) {
  const ids = analyticsIds(input);
  return `(function(w,d,ids){
    if(w.__unbrokenAnalyticsInitialized)return;
    w.__unbrokenAnalyticsInitialized=true;
    function add(src,id){
      if(d.getElementById(id))return;
      var s=d.createElement('script');
      s.id=id;s.async=true;s.src=src;d.head.appendChild(s);
    }
    if(ids.gaId||ids.gtmId){
      w.dataLayer=w.dataLayer||[];
      if(ids.gtmId)w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      if(ids.gaId){
        w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
        w.gtag('js',new Date());
        w.gtag('config',ids.gaId,{anonymize_ip:true});
      }
      var started=false,idle=0,timer=0;
      var events=['pointerdown','keydown','touchstart'];
      function start(){
        if(started)return;
        started=true;
        events.forEach(function(e){w.removeEventListener(e,start,true);});
        w.removeEventListener('load',schedule);
        w.clearTimeout(timer);
        if(idle&&w.cancelIdleCallback)w.cancelIdleCallback(idle);
        if(ids.gaId)add('https://www.googletagmanager.com/gtag/js?id='+ids.gaId,'ga4-library');
        if(ids.gtmId)add('https://www.googletagmanager.com/gtm.js?id='+ids.gtmId,'gtm-library');
      }
      function schedule(){
        if(started)return;
        if(w.requestIdleCallback)idle=w.requestIdleCallback(start,{timeout:1000});
        else start();
      }
      events.forEach(function(e){w.addEventListener(e,start,{capture:true,passive:true});});
      // A slow external resource must not delay Google indefinitely.
      timer=w.setTimeout(start,3000);
      if(d.readyState==='complete')schedule();
      else w.addEventListener('load',schedule,{once:true});
    }
    if(ids.clarityId){
      w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};
      add('https://www.clarity.ms/tag/'+ids.clarityId,'ms-clarity-library');
    }
  })(window,document,${JSON.stringify(ids)});`;
}
