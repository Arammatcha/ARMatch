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
    s.textContent=`
      .aram-entrance-picker{margin:14px 0;padding:16px;border:1px solid #d8b36a55;border-radius:18px;background:linear-gradient(145deg,#211b2d,#11141d);color:#f6e7c5}
      .aram-entrance-picker h3{margin:0 0 6px;font-size:15px}.aram-entrance-picker p{margin:0 0 12px;color:#aaa7b4;font-size:11px;line-height:1.7}
      .aram-entrance-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .aram-entrance-option{padding:11px 8px;border:1px solid #ffffff20;border-radius:13px;background:#171a25;color:#eee;text-align:right}
      .aram-entrance-option.selected{border-color:#e6c77b;box-shadow:0 0 18px #d8b36a20;background:#292235}
      .aram-entrance-option:disabled{opacity:.38;filter:grayscale(1)}.aram-entrance-option b,.aram-entrance-option small{display:block}
      .aram-entrance-option b{font-size:11px}.aram-entrance-option small{margin-top:5px;color:#b4afbd;font-size:9px}
      .aram-entrance-option i{float:left;font-style:normal;font-size:20px;color:#e7ca88}
      .aram-entrance-save{width:100%;margin-top:10px;padding:11px;border:0;border-radius:12px;background:linear-gradient(110deg,#bd9148,#f2d99d);color:#17120a;font-weight:800}
      .aram-entrance-overlay{position:fixed;z-index:99999;inset:0;display:grid;place-items:center;padding:22px;background:radial-gradient(ellipse at center,#151321dd,#050609f2);backdrop-filter:blur(9px);animation:aramEntryFade .35s ease both;pointer-events:none}
      .aram-entrance-stage{--entry:#e8cc8b;--entry-glow:#d9b45a;position:relative;width:min(100%,420px);min-height:330px;padding:30px 20px 34px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:1px solid color-mix(in srgb,var(--entry),transparent 20%);border-radius:28px;background:radial-gradient(ellipse at 50% 42%,color-mix(in srgb,var(--entry-glow),transparent 82%),transparent 62%),linear-gradient(145deg,#242033,#0c1019);box-shadow:0 0 65px color-mix(in srgb,var(--entry-glow),transparent 55%),inset 0 1px #ffffff22;overflow:hidden;isolation:isolate;animation:aramEntryRise .65s cubic-bezier(.18,.8,.25,1) both}
      .aram-entrance-stage:before{content:"";position:absolute;inset:12px;border:1px solid color-mix(in srgb,var(--entry),transparent 78%);border-radius:21px;pointer-events:none}
      .aram-entrance-stage:after{content:"✦     ·     ✧     ·     ✦";position:absolute;top:15px;left:0;right:0;color:var(--entry);letter-spacing:7px;font-size:12px;opacity:.9;animation:aramEntrySpark 1.8s ease-in-out infinite}
      .aram-entrance-art{position:relative;width:210px;height:145px;display:grid;place-items:center;margin:0 auto 5px;isolation:isolate}
      .aram-entrance-symbol{position:relative;z-index:4;font-size:76px;line-height:1;color:var(--entry);filter:drop-shadow(0 0 12px var(--entry-glow)) drop-shadow(0 0 30px var(--entry-glow));animation:aramEntryPulse 1.6s ease-in-out infinite}
      .aram-entrance-orbit{position:absolute;z-index:1;width:116px;height:116px;border:1px solid color-mix(in srgb,var(--entry),transparent 25%);border-radius:50%;box-shadow:0 0 18px var(--entry-glow),inset 0 0 18px color-mix(in srgb,var(--entry-glow),transparent 70%);animation:aramOrbit 5s linear infinite}
      .aram-entrance-orbit:before,.aram-entrance-orbit:after{content:"";position:absolute;width:8px;height:8px;border-radius:50%;background:var(--entry);box-shadow:0 0 14px var(--entry);top:10px;left:12px}
      .aram-entrance-orbit:after{top:auto;left:auto;right:5px;bottom:24px;width:5px;height:5px}
      .aram-entrance-wing{position:absolute;z-index:2;top:34px;width:83px;height:66px;border-top:3px solid var(--entry);border-radius:100% 0 0 0;filter:drop-shadow(0 0 10px var(--entry-glow));opacity:0;transform-origin:100% 100%}
      .aram-entrance-wing.left{left:0;transform:rotate(-24deg) scaleX(.2);border-left:2px solid var(--entry);animation:aramWingLeft .85s .12s ease-out forwards}
      .aram-entrance-wing.right{right:0;transform:scaleX(-.2) rotate(-24deg);border-left:2px solid var(--entry);animation:aramWingRight .85s .12s ease-out forwards}
      .aram-entrance-crown{position:absolute;z-index:3;top:4px;font-size:30px;color:var(--entry);filter:drop-shadow(0 0 14px var(--entry-glow));animation:aramCrownDrop .7s .2s both}
      .aram-entrance-stage h2{position:relative;z-index:5;margin:8px 0 5px;color:#fff0c8;font-size:25px;text-shadow:0 0 20px var(--entry-glow)}
      .aram-entrance-stage p{position:relative;z-index:5;margin:0;color:#e5d7bd;font-size:13px}
      .aram-entrance-stage small{position:relative;z-index:5;display:block;margin-top:13px;color:var(--entry);letter-spacing:2px;font-size:9px}
      .aram-entry-spark .aram-entrance-stage{--entry:#f4d58b;--entry-glow:#e7b94d}
      .aram-entry-diamond .aram-entrance-stage{--entry:#b9edff;--entry-glow:#62caff;background:radial-gradient(ellipse at 50% 42%,#60c9ff33,transparent 60%),linear-gradient(145deg,#192a3a,#10121f)}
      .aram-entry-diamond .aram-entrance-orbit{width:130px;height:130px;border-radius:24%;transform:rotate(45deg);animation:aramCrystalSpin 5s linear infinite}
      .aram-entry-phoenix .aram-entrance-stage{--entry:#ffc16c;--entry-glow:#ff5a21;background:radial-gradient(ellipse at 50% 42%,#ff6b2538,transparent 62%),linear-gradient(145deg,#351b20,#11101a)}
      .aram-entry-phoenix .aram-entrance-symbol{font-size:68px}
      .aram-entry-lion .aram-entrance-stage{--entry:#ffe08a;--entry-glow:#d28a28;background:radial-gradient(ellipse at 50% 42%,#e7a63244,transparent 62%),linear-gradient(145deg,#38291b,#111019)}
      .aram-entry-lion .aram-entrance-orbit{width:138px;height:138px;border-width:5px;border-style:double}
      .aram-entry-galaxy .aram-entrance-stage{--entry:#d0b5ff;--entry-glow:#885bff;background:radial-gradient(ellipse at 50% 42%,#895cff44,transparent 65%),linear-gradient(145deg,#241b42,#0b1020)}
      .aram-entry-galaxy .aram-entrance-orbit{width:160px;height:75px;transform:rotate(-28deg);animation:aramOrbit 3s linear infinite}
      .aram-entry-emperor .aram-entrance-stage{--entry:#ffe6a1;--entry-glow:#e6a928;border-width:2px;background:radial-gradient(ellipse at 50% 42%,#eabf4c44,transparent 65%),linear-gradient(145deg,#3b2a19,#100e15)}
      .aram-entry-emperor .aram-entrance-art:before{content:"";position:absolute;inset:0;border:1px solid #eacb7b88;border-radius:50%;transform:scaleX(1.25);box-shadow:0 0 30px #e6a92866}
      .aram-entry-secret .aram-entrance-stage{--entry:#e3c6ff;--entry-glow:#985dff;border-width:2px;background:radial-gradient(ellipse at 50% 42%,#985dff55,transparent 65%),linear-gradient(145deg,#241538,#090b18);box-shadow:0 0 100px #9a64ff99}
      .aram-entry-secret .aram-entrance-art:before{content:"◈";position:absolute;font-size:150px;color:#b68bff44;text-shadow:0 0 25px #a875ff;animation:aramCrystalSpin 12s linear infinite}
      .aram-entry-emperor .aram-entrance-stage{width:min(100%,520px);height:min(78vh,720px);min-height:520px;padding:0;border:1px solid #eacb7b;background-color:#090807;background-image:linear-gradient(180deg,rgba(5,5,8,.02) 35%,rgba(5,5,8,.22) 58%,rgba(5,5,8,.82) 100%),url("./assets/entrances/aram-emperor-gate.jpg");background-position:center;background-size:cover;background-repeat:no-repeat;border-radius:25px;box-shadow:0 0 90px #e6a92877,0 0 180px #e6a92822,inset 0 0 40px #f6d27a22}
      .aram-entry-emperor .aram-entrance-stage:before{inset:10px;border:1px solid #ffe6a188;border-radius:18px}
      .aram-entry-emperor .aram-entrance-stage:after{top:20px;z-index:2;text-shadow:0 0 14px #ffbd45}
      .aram-entry-emperor .aram-entrance-art{display:none}
      .aram-entry-emperor .aram-entrance-stage h2,.aram-entry-emperor .aram-entrance-stage p,.aram-entry-emperor .aram-entrance-stage>small{display:none}
      .aram-entrance-avatar{position:absolute;z-index:4;top:44%;left:50%;transform:translate(-50%,-50%);width:clamp(68px,19vw,104px);height:clamp(68px,19vw,104px);border-radius:50%;object-fit:cover;border:3px solid #ffe2a0;box-shadow:0 0 0 5px #a56c2377,0 0 32px #ffbd45aa;background:#17121a}
      .aram-entrance-avatar-fallback{position:absolute;z-index:4;top:44%;left:50%;transform:translate(-50%,-50%);width:clamp(68px,19vw,104px);height:clamp(68px,19vw,104px);display:grid;place-items:center;border-radius:50%;border:3px solid #ffe2a0;background:linear-gradient(145deg,#60451e,#161018);color:#ffe5a6;font-size:38px;box-shadow:0 0 32px #ffbd45aa}
      .aram-entrance-royal-info{position:absolute;z-index:5;left:12%;right:12%;top:57%;bottom:auto;padding:14px 12px 12px;border:1px solid #f4d58b99;border-radius:15px;background:linear-gradient(110deg,rgba(12,9,7,.94),rgba(44,28,10,.91),rgba(12,9,7,.94));box-shadow:0 0 30px #ffb52c55,inset 0 1px #fff2c455;text-align:center}
      .aram-entrance-royal-info strong{display:block;color:#fff0c8;font-size:clamp(19px,5vw,27px);text-shadow:0 0 16px #ffb52c;overflow-wrap:anywhere}
      .aram-entrance-royal-info span{display:block;margin-top:5px;color:#f5d58b;font-size:11px;letter-spacing:2px}
      .aram-entrance-royal-info small{display:block;margin-top:5px;color:#e7d7b5;font-size:11px}
      @media(max-height:650px){.aram-entry-emperor .aram-entrance-stage{height:84vh;min-height:0}.aram-entrance-royal-info{top:57%;padding:8px}.aram-entrance-avatar,.aram-entrance-avatar-fallback{top:44%}}
      .royal-entry-event{border-color:#d8b36a77!important;background:linear-gradient(110deg,#382b19,#1b1b27)!important}
      @keyframes aramEntryFade{from{opacity:0}to{opacity:1}}
      @keyframes aramEntryRise{from{opacity:0;transform:translateY(38px) scale(.86);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
      @keyframes aramEntryPulse{0%,100%{transform:scale(.9);filter:brightness(.9)}50%{transform:scale(1.12);filter:brightness(1.45)}}
      @keyframes aramEntrySpark{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
      @keyframes aramOrbit{to{transform:rotate(360deg)}}
      @keyframes aramCrystalSpin{to{transform:rotate(405deg)}}
      @keyframes aramWingLeft{to{opacity:.95;transform:rotate(-24deg) scaleX(1)}}
      @keyframes aramWingRight{to{opacity:.95;transform:scaleX(-1) rotate(-24deg)}}
      @keyframes aramCrownDrop{from{opacity:0;transform:translateY(-28px) scale(.5)}to{opacity:1;transform:translateY(0) scale(1)}}

      .aram-entry-spark .aram-entrance-stage.aram-lv1-video-stage{width:min(100%,520px);height:min(88svh,900px);min-height:0;padding:0;border:0;border-radius:18px;background:#080705;box-shadow:0 0 70px #d99b32aa;overflow:hidden}
      .aram-lv1-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#080705}
      .aram-lv1-vignette{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,transparent 48%,rgba(0,0,0,.12) 62%,rgba(0,0,0,.48) 100%)}
      /* Dynamic member identity is aligned to the empty artwork baked into the video. */
      /* Profile photo fills the original circular portrait opening. */
      .aram-lv1-avatar{position:absolute;z-index:4;left:50%;top:57.2%;transform:translate(-50%,-50%);width:clamp(148px,22svh,236px);height:clamp(148px,22svh,236px);border-radius:50%;object-fit:cover;object-position:center;overflow:hidden;border:0;box-shadow:none;background:transparent}
      .aram-lv1-avatar-fallback{position:absolute;z-index:4;left:50%;top:57.2%;transform:translate(-50%,-50%);width:clamp(148px,22svh,236px);height:clamp(148px,22svh,236px);display:grid;place-items:center;border-radius:50%;border:0;background:transparent;color:#ffe5a6;font-size:clamp(44px,7.5svh,80px);font-weight:800;text-shadow:0 2px 12px #000}
      /* Name sits in the wide lower gold plaque; the level sits in the small plaque below it. */
      .aram-lv1-info{position:absolute;z-index:5;left:16%;right:16%;top:76.4%;transform:translateY(-50%);min-height:0;display:flex;align-items:center;justify-content:center;padding:0 8px;border:0;border-radius:0;background:transparent;box-shadow:none;color:#fff0c8;text-align:center;text-shadow:0 2px 5px #000,0 0 9px #000;pointer-events:none}
      .aram-lv1-info strong{display:block;width:100%;font-size:clamp(20px,3.2svh,31px);font-weight:900;line-height:1.08;overflow-wrap:anywhere}.aram-lv1-info:before,.aram-lv1-info:after{content:none}
      .aram-lv1-level{position:absolute;z-index:5;left:35%;right:35%;top:88.1%;transform:translateY(-50%);color:#ffe2a0;font-size:clamp(16px,2.7svh,24px);font-weight:900;letter-spacing:1.2px;text-align:center;text-shadow:0 2px 8px #000,0 0 12px #e7a928;pointer-events:none}
      .aram-lv1-sound{position:absolute;z-index:6;top:18px;right:18px;padding:9px 13px;border:1px solid #f5d58b99;border-radius:30px;background:#100c08aa;color:#ffe6ae;font-size:11px}

      @media(prefers-reduced-motion:reduce){.aram-entrance-overlay,.aram-entrance-stage,.aram-entrance-symbol,.aram-entrance-orbit,.aram-entrance-wing,.aram-entrance-crown{animation:none!important}}
    `;
    document.head.appendChild(s);
  }
  let royalAudioContext=null;
  function unlockRoyalAudio(){
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!royalAudioContext)royalAudioContext=new AC();if(royalAudioContext.state==="suspended")royalAudioContext.resume().catch(()=>{});}catch(e){console.warn("Royal entrance audio unavailable",e);}
  }
  function playRoyalSound(id){
    try{
      unlockRoyalAudio();const ctx=royalAudioContext;if(!ctx||ctx.state!=="running")return;
      const now=ctx.currentTime,master=ctx.createGain();master.gain.setValueAtTime(.0001,now);master.gain.exponentialRampToValueAtTime(.22,now+.32);master.gain.setValueAtTime(.18,now+5.7);master.gain.exponentialRampToValueAtTime(.0001,now+6.9);master.connect(ctx.destination);
      const tone=(freq,start,duration,wave,volume,slide)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=wave||"sine";osc.frequency.setValueAtTime(freq,start);if(slide)osc.frequency.exponentialRampToValueAtTime(slide,start+duration);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.08);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+duration+.03);};
      const base=id==="diamond"?220:id==="phoenix"?164.8:id==="lion"?146.8:id==="galaxy"?130.8:id==="emperor"||id==="secret"?110:196;
      tone(base,now,5.8,"sawtooth",.10,base*1.5);tone(base*2,now+.12,5.2,"sine",.07,base*2.4);tone(55,now+.05,1.4,"sine",.24,34);tone(880,now+.42,.9,"sine",.12,1320);
      [0,.62,1.25,2.05,2.9,3.8,4.7].forEach((offset,index)=>{const notes=id==="diamond"?[659,784,988,1175,988,784,659]:id==="phoenix"?[392,523,659,784,659,523,392]:id==="galaxy"?[440,554,659,880,988,880,659]:[523,659,784,1046,784,659,523];tone(notes[index],now+offset,.9,"sine",.075);tone(notes[index]*2,now+offset+.035,.62,"triangle",.035);});
      tone(id==="secret"||id==="emperor"?73.4:82.4,now+5.1,1.5,"sine",.16,55);
    }catch(e){console.warn("Could not play royal entrance sound",e);}
  }
  function play(data={}){
    styles();
    const id=tiers.some(t=>t.id===data.entrance_id)?data.entrance_id:"spark";
    const tier=tiers.find(t=>t.id===id)||tiers[0];
    const displayName=esc(data.winner_name||"عضو أرام"),displayLevel=Number(data.level||1),avatarUrl=/^https?:\/\//i.test(String(data.avatar_url||""))?esc(data.avatar_url):"";
    const overlay=document.createElement("div");overlay.className="aram-entrance-overlay aram-entry-"+id;
    if(id==="spark"){
      overlay.innerHTML='<div class="aram-entrance-stage aram-lv1-video-stage"><video class="aram-lv1-video" src="./assets/entrances/ARAM_CHAT_Golden_Dragon_Entrance_CLEAN-2.mp4" autoplay playsinline preload="auto"></video><div class="aram-lv1-vignette"></div>'+(avatarUrl?'<img class="aram-lv1-avatar" src="'+avatarUrl+'" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'aram-lv1-avatar-fallback\',textContent:'+JSON.stringify('ع'.slice(0,1))+'}))">':'<div class="aram-lv1-avatar-fallback">'+esc(displayName.slice(0,1))+'</div>')+'<div class="aram-lv1-info"><strong>'+displayName+'</strong></div><div class="aram-lv1-level">LV.'+displayLevel+'</div><button type="button" class="aram-lv1-sound" hidden>تشغيل الصوت</button></div>';
      document.body.appendChild(overlay);
      const video=overlay.querySelector("video"),sound=overlay.querySelector(".aram-lv1-sound");
      video.loop=false;video.muted=false;video.volume=.92;
      const finish=()=>{if(overlay.isConnected)overlay.remove();};
      video.addEventListener("ended",finish,{once:true});
      video.addEventListener("error",()=>{sound.hidden=false;sound.textContent="تعذر تحميل فيديو الدخولية";},{once:true});
      video.play().catch(()=>{video.muted=true;sound.hidden=false;sound.textContent="🔊 تشغيل صوت التنين";});
      sound.addEventListener("click",()=>{video.muted=false;video.play().then(()=>sound.remove()).catch(()=>{});});
      window.setTimeout(finish,8500);
      return;
    }
    const crown=(id==="lion"||id==="emperor"||id==="secret")?'<span class="aram-entrance-crown">♛</span>':"";
    const wings=id==="phoenix"?'<span class="aram-entrance-wing left"></span><span class="aram-entrance-wing right"></span>':"";
    const art='<div class="aram-entrance-art">'+crown+wings+'<span class="aram-entrance-orbit"></span><div class="aram-entrance-symbol">'+tier.icon+'</div></div>';
    const emperorInfo=id==="emperor"?'<div class="aram-entrance-avatar-fallback">'+esc(displayName.slice(0,1))+'</div>'+(avatarUrl?'<img class="aram-entrance-avatar" src="'+avatarUrl+'" alt="">':"")+'<div class="aram-entrance-royal-info"><strong>'+displayName+'</strong><span>دخولية الإمبراطور</span><small>ARAM CHAT · LV.'+displayLevel+'</small></div>':"";
    overlay.innerHTML='<div class="aram-entrance-stage">'+art+emperorInfo+'<h2>'+displayName+'</h2><p>'+esc(data.entrance_title||tier.name)+'</p><small>ARAM CHAT · LV.'+displayLevel+'</small></div>';
    document.body.appendChild(overlay);
    playRoyalSound(id);
    window.setTimeout(()=>overlay.remove(),7000);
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
  window.ARAM_ROYAL_ENTRANCES={play,mount:installPicker,unlockAudio:unlockRoyalAudio};
})();