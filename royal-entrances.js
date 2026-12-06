/* ARAM CHAT — Royal room entrances and unlockable entrance selector */
(() => {
  "use strict";
  const db = () => window.aramDb;
  const user = () => window.aramUser;
  const tiers = [
    {id:"spark",name:"الشرارة الذهبية",unlock:1,icon:"✦",desc:"وميض ذهبي راقٍ"},
    {id:"diamond",name:"الألماس",unlock:2,icon:"◇",desc:"بلورات فضية وسماوية"},
    {id:"phoenix",name:"العنقاء",unlock:4,icon:"🔥",desc:"أجنحة نارية ذهبية"},
    {id:"lion",name:"الأسد الملكي",unlock:6,icon:"♛",desc:"هيبة الأسد الذهبي"},
    {id:"galaxy",name:"المجرة",unlock:8,icon:"✧",desc:"بوابة كونية ونجوم"},
    {id:"emperor",name:"الإمبراطور",unlock:10,icon:"👑",desc:"تاج ووهج إمبراطوري"},
    {id:"secret",name:"بوابة العرش الخفي",unlock:10,minXp:12000,secret:true,icon:"◈",desc:"دخولية سرية للنخبة"}
  ];
  const thresholds=[0,100,300,650,1100,1800,2800,4200,6000,8500];
  const levelFor=xp=>thresholds.reduce((n,t,i)=>Number(xp||0)>=t?i+1:n,1);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function styles(){
    if(document.getElementById("aram-royal-entrance-style"))return;
    const s=document.createElement("style");s.id="aram-royal-entrance-style";
    s.textContent=".aram-entrance-picker{margin:14px 0;padding:16px;border:1px solid #d8b36a55;border-radius:18px;background:linear-gradient(145deg,#211b2d,#11141d);color:#f6e7c5}.aram-entrance-picker h3{margin:0 0 6px;font-size:15px}.aram-entrance-picker p{margin:0 0 12px;color:#aaa7b4;font-size:11px;line-height:1.7}.aram-entrance-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.aram-entrance-option{padding:11px 8px;border:1px solid #ffffff20;border-radius:13px;background:#171a25;color:#eee;text-align:right}.aram-entrance-option.selected{border-color:#e6c77b;box-shadow:0 0 18px #d8b36a20;background:#292235}.aram-entrance-option:disabled{opacity:.38;filter:grayscale(1)}.aram-entrance-option b,.aram-entrance-option small{display:block}.aram-entrance-option b{font-size:11px}.aram-entrance-option small{margin-top:5px;color:#b4afbd;font-size:9px}.aram-entrance-option i{float:left;font-style:normal;font-size:20px;color:#e7ca88}.aram-entrance-save{width:100%;margin-top:10px;padding:11px;border:0;border-radius:12px;background:linear-gradient(110deg,#bd9148,#f2d99d);color:#17120a;font-weight:800}.aram-entrance-overlay{position:fixed;z-index:99999;inset:0;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at center,#151321dd,#050609f2);backdrop-filter:blur(9px);animation:aramEntryFade .35s ease both;pointer-events:none}.aram-entrance-stage{position:relative;width:min(100%,420px);padding:34px 20px;animation:aramEntryRise .65s cubic-bezier(.18,.8,.25,1) both;text-align:center;border:1px solid #e8cc8b88;border-radius:28px;background:radial-gradient(ellipse at 50% 0%,#55402788,transparent 65%),linear-gradient(145deg,#242033,#0c1019);box-shadow:0 0 55px #d9b45a33,inset 0 1px #ffffff22;overflow:hidden}.aram-entrance-stage:before,.aram-entrance-stage:after{content:'✦ · ✧ · ✦';position:absolute;left:0;right:0;color:#f6d991;letter-spacing:9px;opacity:.8;animation:aramEntrySpark 2s ease-in-out infinite}.aram-entrance-stage:before{top:16px}.aram-entrance-stage:after{bottom:16px}.aram-entrance-symbol{font-size:66px;line-height:1.3;color:#f4d58b;text-shadow:0 0 28px #e7c36b;animation:aramEntryPulse 1.8s ease-in-out infinite}.aram-entrance-stage h2{margin:10px 0 5px;color:#fff0c8;font-size:24px;text-shadow:0 0 20px #e4bd6c66}.aram-entrance-stage p{margin:0;color:#d6c6a4;font-size:12px}.aram-entrance-stage small{display:block;margin-top:13px;color:#d7b66e;letter-spacing:2px;font-size:9px}.aram-entry-diamond .aram-entrance-stage{border-color:#9bd9f5;box-shadow:0 0 55px #77c8ff44}.aram-entry-diamond .aram-entrance-symbol{color:#b8edff}.aram-entry-phoenix .aram-entrance-stage,.aram-entry-lion .aram-entrance-stage{box-shadow:0 0 70px #e38d3544}.aram-entry-galaxy .aram-entrance-stage{border-color:#b99aff;box-shadow:0 0 65px #9b72ff55}.aram-entry-emperor .aram-entrance-stage{border-width:2px;box-shadow:0 0 90px #f1cb6b77}.aram-entry-secret .aram-entrance-stage{border-color:#c7a5ff;border-width:2px;box-shadow:0 0 100px #9a64ff99}.aram-entry-secret .aram-entrance-symbol{color:#dfc7ff;text-shadow:0 0 35px #a875ff}.royal-entry-event{border-color:#d8b36a77!important;background:linear-gradient(110deg,#382b19,#1b1b27)!important}@keyframes aramEntryFade{from{opacity:0}to{opacity:1}}@keyframes aramEntryRise{from{opacity:0;transform:translateY(35px) scale(.88)}to{opacity:1;transform:none}}@keyframes aramEntryPulse{0%,100%{transform:scale(.92);filter:brightness(.9)}50%{transform:scale(1.12);filter:brightness(1.35)}}@keyframes aramEntrySpark{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}@media(prefers-reduced-motion:reduce){.aram-entrance-overlay,.aram-entrance-stage,.aram-entrance-symbol{animation:none!important}}";
    document.head.appendChild(s);
  }
  function play(data={}){
    styles();
    const id=tiers.some(t=>t.id===data.entrance_id)?data.entrance_id:"spark";
    const tier=tiers.find(t=>t.id===id)||tiers[0];
    const overlay=document.createElement("div");overlay.className="aram-entrance-overlay aram-entry-"+id;
    overlay.innerHTML='<div class="aram-entrance-stage"><div class="aram-entrance-symbol">'+tier.icon+'</div><h2>'+esc(data.winner_name||"عضو أرام")+'</h2><p>'+esc(data.entrance_title||tier.name)+'</p><small>ARAM CHAT · LV.'+Number(data.level||1)+'</small></div>';
    document.body.appendChild(overlay);
    window.setTimeout(()=>overlay.remove(),3600);
  }
  let selected="spark",level=1;
  async function installPicker(){
    const root=document.querySelector("#innerDetails .aram-level-panel");
    if(!root||root.querySelector(".aram-entrance-picker")||root.dataset.entranceLoading==="1"||!db()||!user())return;
    root.dataset.entranceLoading="1";
    const [p,x]=await Promise.all([
      db().from("profiles").select("selected_entrance").eq("id",user().id).maybeSingle(),
      db().from("aram_level_progress").select("xp_total").eq("user_id",user().id).maybeSingle()
    ]);
    if(p.error||x.error){root.dataset.entranceLoading="0";let old=root.parentElement.querySelector(".aram-entrance-picker");if(!old){old=document.createElement("section");old.className="aram-entrance-picker";root.insertAdjacentElement("afterend",old);}old.innerHTML="<h3>👑 دخوليات أرام الملكية</h3><p>تعذر تحميل بيانات الدخوليات. أعد فتح الملف الشخصي بعد لحظات.</p><small style=\"color:#ffb5a8\">"+esc((p.error||x.error).message)+"</small>";return;}
    const currentXp=Number(x.data?.xp_total||0);level=levelFor(currentXp);selected=p.data?.selected_entrance||"spark";
    const box=document.createElement("section");box.className="aram-entrance-picker";
    box.innerHTML='<h3>👑 دخوليتك الملكية</h3><p>افتح دخوليات جديدة مع تقدم مستواك، واختر أي دخولية اكتسبتها لتظهر عند دخولك الغرف.</p><div class="aram-entrance-options">'+tiers.filter(t=>!t.secret||currentXp>=(t.minXp||0)).map(t=>
      '<button type="button" class="aram-entrance-option '+(selected===t.id?"selected":"")+'" data-entrance="'+t.id+'" '+(level<t.unlock||currentXp<(t.minXp||0)?"disabled":"")+'><i>'+t.icon+'</i><b>'+t.name+'</b><small>'+(level>=t.unlock&&currentXp>=(t.minXp||0)?"مفتوحة · "+t.desc:(t.secret?"تُفتح بعد "+Number(t.minXp).toLocaleString("ar")+" XP":"تُفتح عند LV."+t.unlock))+'</small></button>'
    ).join("")+'</div><button type="button" class="aram-entrance-save">حفظ الدخولية المختارة</button><p class="aram-entrance-status" aria-live="polite"></p>';
    root.insertAdjacentElement("afterend",box);
    box.addEventListener("click",e=>{
      const b=e.target.closest("[data-entrance]");if(!b||b.disabled)return;
      selected=b.dataset.entrance;box.querySelectorAll("[data-entrance]").forEach(el=>el.classList.toggle("selected",el===b));
      play({winner_name:user().user_metadata?.display_name||"معاينة الدخولية",entrance_id:selected,entrance_title:tiers.find(t=>t.id===selected).name,level});
    });
    box.querySelector(".aram-entrance-save").addEventListener("click",async()=>{
      const status=box.querySelector(".aram-entrance-status");
      const {error}=await db().from("profiles").update({selected_entrance:selected}).eq("id",user().id);
      status.textContent=error?"تعذر حفظ الدخولية: "+error.message:"تم حفظ دخوليتك الملكية بنجاح ✨";
    });
  }
  const observer=new MutationObserver(()=>{if(document.querySelector("#innerDetails .aram-level-panel"))installPicker();});
  styles(); const profileHost=document.getElementById("innerDetails")||document.body; observer.observe(profileHost,{childList:true,subtree:true}); window.addEventListener("aram:ready",()=>{styles();installPicker();}); if(document.querySelector("#innerDetails .aram-level-panel"))installPicker();
  window.ARAM_ROYAL_ENTRANCES={play,mount:installPicker};
})();