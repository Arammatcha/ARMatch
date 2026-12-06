/* ARAM CHAT media + profile module */
(function(){
"use strict";
const $=id=>document.getElementById(id), db=()=>window.aramDb, me=()=>window.aramUser;
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say=(s,bad)=>{const e=$("innerDescription");if(e){e.textContent=s;e.style.color=bad?"#ff9c9c":"#e4ce9e";}};
const page=(title,desc,html)=>{$("homePage").classList.add("hidden");$("innerPage").classList.remove("hidden");$("innerTitle").textContent=title;$("innerDescription").textContent=desc;$("innerIcon").textContent="✦";$("innerStatus").textContent="";$("innerDetails").className="feature-content";$("innerDetails").innerHTML=html;};
const ext=f=>(f.name.split(".").pop()||"").toLowerCase();

function injectProfileStyle(){
 if($("aram-media-profile-style"))return;
 const s=document.createElement("style");s.id="aram-media-profile-style";
 s.textContent=`
 .aram-profile-hub,.aram-story-compose{display:grid;gap:14px}
 .aram-profile-hero{padding:20px;border:1px solid #d8b36a55;border-radius:22px;background:radial-gradient(ellipse at 85% 5%,#8b6ad633,transparent 42%),linear-gradient(145deg,#211b30,#11151e 72%,#211b18);box-shadow:0 16px 35px #0006}
 .aram-profile-top,.aram-profile-identity{display:flex;align-items:center;gap:12px}.aram-profile-top{justify-content:space-between;color:#e9ce91;font-size:10px;letter-spacing:1px}
 .aram-profile-spark{font-size:22px}.aram-profile-identity{margin:20px 0 14px}.aram-profile-avatar{width:72px;height:72px;flex:0 0 72px;border-radius:50%;display:grid;place-items:center;overflow:hidden;border:2px solid #e5c77f;background:#30263c;color:#f7dfaa;font-size:27px}
 .aram-profile-avatar img{width:100%;height:100%;object-fit:cover}.aram-profile-name{min-width:0;flex:1}.aram-profile-name h2{margin:0 0 6px;font-size:18px;color:#fff0cf;overflow-wrap:anywhere}.aram-profile-name span,.aram-profile-name small{display:block;color:#cbb985;font-size:10px;overflow-wrap:anywhere}.aram-profile-name small{margin-top:5px;color:#aaa6b5}
 .aram-edit-btn,.aram-action-tile,.aram-service-row{border:1px solid #d8b36a55;background:#ffffff0a;color:#f2d99d;border-radius:12px;padding:9px;font-size:11px}
 .aram-profile-badges{display:flex;gap:7px;flex-wrap:wrap}.aram-profile-badges span{padding:7px 10px;border-radius:20px;background:#ffffff0b;color:#dfc68f;font-size:9px}
 .aram-profile-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.aram-profile-stat{padding:14px 5px;text-align:center;border:1px solid #ffffff18;border-radius:15px;background:#151821}.aram-profile-stat b,.aram-profile-stat small{display:block}.aram-profile-stat b{font-size:20px;color:#f3d795}.aram-profile-stat small{margin-top:5px;color:#a9a8b2;font-size:9px}
 .aram-wallet-card{display:flex;align-items:center;gap:12px;padding:16px;border:1px solid #d8b36a55;border-radius:17px;background:linear-gradient(110deg,#302416,#171923)}.aram-wallet-symbol{font-size:27px;color:#f3d795}.aram-wallet-copy{flex:1}.aram-wallet-copy small,.aram-wallet-copy b{display:block}.aram-wallet-copy small{color:#c8b88f;font-size:10px}.aram-wallet-copy b{margin-top:5px;color:#ffe3a0;font-size:18px}.aram-wallet-link{color:#c9b17d;font-size:10px}
 .aram-profile-panel{padding:16px;border:1px solid #ffffff18;border-radius:18px;background:#141720}.aram-panel-heading{display:flex;justify-content:space-between;color:#e5c985}.aram-panel-heading small{font-size:9px;letter-spacing:1px}.aram-panel-heading h3{margin:5px 0 14px;font-size:15px}.aram-action-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.aram-action-tile{min-height:76px;display:grid;place-items:center;gap:6px;background:linear-gradient(145deg,#242233,#171923)}.aram-action-tile i{font-style:normal;font-size:22px}.aram-action-tile b{font-size:11px}.aram-profile-foot{text-align:center;color:#a58b59;font-size:9px;letter-spacing:1px;padding:8px}
 .aram-prof-editor{display:grid;gap:11px}.aram-prof-editor label{color:#e5c985;font-size:12px}.aram-prof-editor input,.aram-prof-editor textarea{width:100%;padding:12px;border:1px solid #ffffff24;border-radius:11px;background:#0c0f15;color:#fff}.aram-prof-preview{width:92px;height:92px;border-radius:50%;object-fit:cover;border:2px solid #d8b36a}.aram-avatar-picker input{display:none}.aram-avatar-pick-btn{display:flex;align-items:center;gap:10px;padding:13px;border:1px dashed #b99a5d;border-radius:13px}.aram-avatar-pick-btn small{display:block;color:#aaa;font-size:10px}.aram-avatar-pick-gem{font-size:23px}
 .aram-story-compose{padding:17px;border:1px solid #d8b36a44;border-radius:19px;background:linear-gradient(145deg,#1d1b28,#11151d)}.aram-story-heading{display:flex;align-items:center;gap:11px;color:#f3d99d}.aram-story-heading>span{font-size:25px}.aram-story-heading strong,.aram-story-heading small{display:block}.aram-story-heading small{margin-top:5px;color:#aaa;font-size:10px}.aram-story-picks{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:16px}.aram-story-picks button{padding:14px 8px;border:1px solid #d8b36a44;border-radius:13px;background:#ffffff08;color:#f2d99d;font-size:11px}.aram-story-picks b{display:block;font-size:22px;margin-bottom:6px}.aram-story-picks small{display:block;color:#aaa;font-size:9px;margin-top:5px}
 .aram-story-preview{display:none;margin-top:13px}.aram-story-preview.show{display:block}.aram-story-preview img,.aram-story-preview video{display:block;width:100%;max-height:360px;object-fit:contain;border-radius:13px;background:#08090c}.aram-story-preview-actions{display:flex;gap:8px;margin-top:10px}.aram-story-hint{margin:12px 0;color:#b7a77f;font-size:9px}.aram-story-compose>small{color:#aaa;font-size:10px}
 .aram-story-card{margin:12px 0;padding:12px;border:1px solid #ffffff1b;border-radius:16px;background:#151821}.aram-story-user{display:flex;align-items:center;gap:9px;margin-bottom:10px;color:#f0d9a2;font-size:11px}.aram-story-user img,.aram-story-user i{width:32px;height:32px;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:#342943;font-style:normal}.aram-story-card>img,.aram-story-card>video{width:100%;max-height:420px;object-fit:contain;border-radius:12px;background:#08090c}.aram-story-time{color:#92939d;font-size:9px;margin-right:auto}
 @media(min-width:560px){.aram-action-grid{grid-template-columns:repeat(4,1fr)}}
 `;
 document.head.appendChild(s);
}
function storyCard(story,owner){
 const name=owner?.display_name||owner?.username||"عضو أرام";
 const avatar=owner?.avatar_url?'<img src="'+esc(owner.avatar_url)+'" alt="">':'<i>'+esc([...name][0]||"A")+'</i>';
 const media=story.media_type==="video"?'<video controls playsinline preload="metadata" src="'+esc(story.media_url)+'"></video>':'<img loading="lazy" src="'+esc(story.media_url)+'" alt="قصة '+esc(name)+'">';
 const when=story.created_at?new Date(story.created_at).toLocaleString("ar",{dateStyle:"short",timeStyle:"short"}):"";
 return '<article class="aram-story-card"><div class="aram-story-user">'+avatar+'<b>'+esc(name)+'</b><span class="aram-story-time">'+esc(when)+'</span></div>'+media+'</article>';
}

async function profile(){
 const u=me();if(!u)throw Error("سجّل الدخول أولاً.");
 const r=await db().from("profiles").select("id,username,display_name,avatar_url,bio,aram_id").eq("id",u.id).maybeSingle();
 if(r.error)throw r.error;if(r.data)return r.data;
 const base=(u.user_metadata?.display_name||u.email?.split("@")[0]||"aram").toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,18)||"aram";
 const x=await db().from("profiles").upsert({id:u.id,username:base+"_"+u.id.slice(0,6),display_name:u.user_metadata?.display_name||base},{onConflict:"id"}).select("id,username,display_name,avatar_url,bio,aram_id").single();
 if(x.error)throw x.error;return x.data;
}
function home(p){const n=p.display_name||p.username||"عضو أرام";$("profileName").textContent=n;$("welcomeName").textContent="أهلاً، "+n;const a=$("avatarLetter");if(p.avatar_url)a.innerHTML='<img alt="الصورة الشخصية" src="'+esc(p.avatar_url)+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';else a.textContent=[...n][0]||"A";
 let b=$("aramProfileShortcut");if(!b){b=document.createElement("button");b.id="aramProfileShortcut";b.type="button";b.className="feature-btn";b.textContent="تعديل الملف";document.querySelector(".profile-row").appendChild(b);b.addEventListener("click",profilePage);}
}
async function profilePage(){
 injectProfileStyle();
 page("ملفي الشخصي","هويتك ومقتنياتك ومساحتك في عالم أرام.",'<div class="feature-loading">جارٍ تجهيز ملفك…</div>');
 try{
  const p=await profile(), u=me(), n=p.display_name||p.username||"عضو أرام";
  const [wallet,stories,rooms,gifts]=await Promise.all([
   db().from("wallet_balances").select("balance").eq("user_id",u.id).maybeSingle(),
   db().from("stories").select("id",{count:"exact",head:true}).eq("user_id",u.id),
   db().from("room_members").select("room_id",{count:"exact",head:true}).eq("user_id",u.id),
   db().from("gift_transactions").select("id",{count:"exact",head:true}).eq("recipient_id",u.id)
  ]);
  const balance=wallet.error?null:Number(wallet.data?.balance||0);
  const storyCount=stories.error?null:Number(stories.count||0), roomCount=rooms.error?null:Number(rooms.count||0), giftCount=gifts.error?null:Number(gifts.count||0);
  const avatar=p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="الصورة الشخصية">':'<span>'+esc([...n][0]||"A")+'</span>';
  const stat=(v,label)=>'<div class="aram-profile-stat"><b>'+ (v===null?"—":Number(v).toLocaleString()) +'</b><small>'+label+'</small></div>';
  const tile=(icon,label,key)=>'<button type="button" class="aram-action-tile" data-profile-action="'+key+'"><i>'+icon+'</i><b>'+label+'</b></button>';
  const row=(icon,label,sub,key)=>'<button type="button" class="aram-service-row" data-profile-action="'+key+'"><i>'+icon+'</i><span><b>'+label+'</b><small>'+sub+'</small></span><em>‹</em></button>';
  $("innerDetails").innerHTML=
   '<div class="aram-profile-hub">'+
    '<section class="aram-profile-hero"><div class="aram-profile-top"><span class="aram-profile-kicker">ARAM CHAT · YOUR UNIVERSE</span><span class="aram-profile-spark">✦</span></div>'+
     '<div class="aram-profile-identity"><div class="aram-profile-avatar">'+avatar+'</div><div class="aram-profile-name"><h2>'+esc(n)+'</h2><span>ARAM ID · '+esc(p.aram_id||p.username||"—")+'</span><small>حسابك، عالمك، بصمتك في أرام</small></div><button id="aramEditProfile" type="button" class="aram-edit-btn">تعديل ✎</button></div>'+
     '<div class="aram-profile-badges"><span>✧ عضو أرام</span><span>◈ الرتبة: تُفعّل مع نظام الشحن</span></div>'+
    '</section>'+
    '<section class="aram-profile-stats">'+stat(storyCount,"قصصي المنشورة")+stat(roomCount,"مرات دخول الغرف")+stat(giftCount,"الهدايا المستلمة")+'</section>'+
    '<section class="aram-wallet-card"><span class="aram-wallet-symbol">◆</span><div class="aram-wallet-copy"><small>رصيد عملات أرام</small><b>'+(balance===null?"غير متاح":balance.toLocaleString()+" 🪙")+'</b></div><span class="aram-wallet-link">رصيدك</span></section>'+
    '<section class="aram-profile-panel"><div class="aram-panel-heading"><div><small>PLAY · CONNECT · WIN</small><h3>عالم الألعاب والغرف</h3></div><i>♢</i></div><div class="aram-action-grid">'+
      tile("🎮","ساحة الألعاب","games")+tile("🎙","الغرف الصوتية","rooms")+tile("🎁","الهدايا","gifts")+tile("✦","القصص","stories")+
    '</div></section>'+
    '<div class="aram-profile-foot">✦ ARAM CHAT · MADE FOR YOUR MOMENTS ✦</div>'+
   '</div>';
  $("aramEditProfile").onclick=()=>renderProfileEditor(p);
  $("innerDetails").querySelectorAll("[data-profile-action]").forEach(btn=>btn.onclick=()=>profileAction(btn.dataset.profileAction));
 }catch(e){say("تعذر تحميل الملف الشخصي: "+e.message,true);}
}
function renderProfileEditor(p){
 const n=p.display_name||p.username||"عضو أرام";
 $("innerDetails").innerHTML='<section class="feature-card aram-prof-editor"><button type="button" id="aramBackProfile" class="feature-btn">‹ العودة إلى حسابي</button><img id="aramPreview" class="aram-prof-preview" src="'+esc(p.avatar_url||"")+'" style="'+(p.avatar_url?"":"display:none")+'"><label>صورة البروفايل</label><div class="aram-avatar-picker"><input id="aramAvatar" type="file" accept="image/*"><label for="aramAvatar" class="aram-avatar-pick-btn"><span class="aram-avatar-pick-gem">✦</span><span><b>اختيار صورة جديدة</b><small>اختر صورة تليق بهويتك في أرام</small></span><span class="aram-avatar-pick-arrow">↗</span></label></div><label>الاسم الظاهر</label><input id="aramName" maxlength="40" value="'+esc(n)+'"><label>نبذة عنك</label><textarea id="aramBio" maxlength="160" rows="3">'+esc(p.bio||"")+'</textarea><small>معرّف أرام: '+esc(p.aram_id||p.username||"—")+'</small><button id="aramSave" class="feature-btn primary" type="button">حفظ التغييرات</button></section>';
 $("aramBackProfile").onclick=profilePage;
 $("aramAvatar").onchange=e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>10*1024*1024){say("اختر صورة لا يتجاوز حجمها 10 ميغابايت.",true);e.target.value="";return;}const im=$("aramPreview");im.src=URL.createObjectURL(file);im.style.display="block";};
 $("aramSave").onclick=async()=>{const b=$("aramSave");b.disabled=true;b.textContent="جارٍ الحفظ…";try{let url=p.avatar_url;const file=$("aramAvatar").files?.[0];if(file){const suffix=ext(file);if(!["jpg","jpeg","png","webp","gif"].includes(suffix))throw Error("صيغة الصورة غير مدعومة.");const path=me().id+"/"+crypto.randomUUID()+"."+suffix;const up=await db().storage.from("avatars").upload(path,file,{contentType:file.type});if(up.error)throw up.error;url=db().storage.from("avatars").getPublicUrl(path).data.publicUrl;}const name=$("aramName").value.trim();if(!name)throw Error("اكتب الاسم الظاهر.");const bio=$("aramBio").value.trim();const r=await db().from("profiles").update({display_name:name,avatar_url:url,bio}).eq("id",me().id);if(r.error)throw r.error;home({...p,display_name:name,avatar_url:url,bio});say("تم تحديث الملف الشخصي.");await profilePage();}catch(e){say("تعذر الحفظ: "+e.message,true);}finally{if($("aramSave")){$("aramSave").disabled=false;$("aramSave").textContent="حفظ التغييرات";}}};
}
function profileAction(key){
 const routes={games:"games",rooms:"rooms",gifts:"gifts",stories:"stories"};
 if(routes[key]){const nav=document.querySelector('[data-page="'+routes[key]+'"]');if(nav){nav.click();return;}}
 if(key==="invite"){
  const link=location.href.split("?")[0];
  if(navigator.share){navigator.share({title:"انضم إلى أرام شات",text:"تعال إلى عالم أرام شات!",url:link}).catch(()=>{});}
  else if(navigator.clipboard){navigator.clipboard.writeText(link).then(()=>say("تم نسخ رابط أرام شات."),()=>say("تعذر نسخ الرابط.",true));}
  else say("انسخ رابط التطبيق وشاركه مع أصدقائك.");
  return;
 }
 const labels={visitors:"الزوار",family:"العائلة",agents:"الوكالات",tasks:"المهام",levels:"مركز المستوى",id:"الآيدي المميز",supporters:"الداعمون",wallet:"المحفظة",vip:"مركز VIP",store:"المتجر",bag:"الحقيبة",settings:"الإعدادات",support:"خدمة العملاء"};
 say("قسم "+(labels[key]||"أرام")+" لم يُربط بعد ببياناته وصلاحياته؛ لم نضع زرّاً وهمياً يدّعي العمل.");
}
async function storiesPage(){
 injectProfileStyle();page("القصص","اختر نوع قصتك، عاينها، ثم انشرها بسهولة.",'<section class="aram-story-compose"><div class="aram-story-heading"><span>✦</span><div><strong>لحظتك تستحق أن تُروى</strong><small>شارك صورة أو فيديو مع أصدقاء أرام</small></div></div><div class="aram-story-picks"><button id="chooseStoryImage" type="button"><b>▧</b>إضافة صورة<small>اختر صورة من الاستديو</small></button><button id="chooseStoryVideo" type="button"><b>▶</b>إضافة فيديو<small>اختر مقطعاً من هاتفك</small></button></div><input id="storyImageFile" type="file" accept="image/*" hidden><input id="storyVideoFile" type="file" accept="video/*" hidden><div id="storyPreview" class="aram-story-preview"><div id="storyPreviewMedia"></div><div class="aram-story-preview-actions"><button id="storyPublish" class="feature-btn primary" type="button">نشر القصة الآن ✨</button><button id="storyCancel" class="feature-btn" type="button">إلغاء</button></div></div><div class="aram-story-hint"><i>✦</i> تختفي بعد 24 ساعة <i>·</i> صورة حتى 10MB <i>·</i> فيديو حتى 100MB</div><small id="storyStatus">اختر صورة أو فيديو للبدء</small></section><div id="storyList" class="feature-content">جارٍ تحميل القصص…</div>');
 let file=null,type=null,preview=null;
 $("chooseStoryImage").onclick=()=>$("storyImageFile").click();$("chooseStoryVideo").onclick=()=>$("storyVideoFile").click();
 const choose=(f,t)=>{if(!f)return;if(!f.type.startsWith(t+"/")){say(t==="image"?"اختر صورة.":"اختر فيديو.",true);return;}if(f.size>(t==="image"?10:100)*1048576){say("حجم الملف أكبر من الحد المسموح.",true);return;}file=f;type=t;if(preview)URL.revokeObjectURL(preview);preview=URL.createObjectURL(f);$("storyPreviewMedia").innerHTML=t==="image"?'<img src="'+preview+'" alt="معاينة القصة">':'<video controls playsinline src="'+preview+'"></video>';$("storyPreview").classList.add("show");$("storyStatus").textContent="جاهز للنشر";};
 $("storyImageFile").onchange=e=>choose(e.target.files?.[0],"image");$("storyVideoFile").onchange=e=>choose(e.target.files?.[0],"video");
 $("storyCancel").onclick=()=>{file=null;type=null;if(preview)URL.revokeObjectURL(preview);preview=null;$("storyPreview").classList.remove("show");$("storyPreviewMedia").innerHTML="";$("storyImageFile").value="";$("storyVideoFile").value="";};
 $("storyPublish").onclick=async()=>{if(!file)return;const b=$("storyPublish");b.disabled=true;b.textContent="جارٍ النشر…";$("storyStatus").textContent="يتم رفع الوسائط…";try{const suffix=ext(file),path=me().id+"/"+crypto.randomUUID()+"."+suffix;const up=await db().storage.from("stories").upload(path,file,{contentType:file.type});if(up.error)throw up.error;const url=db().storage.from("stories").getPublicUrl(path).data.publicUrl;const ins=await db().from("stories").insert({user_id:me().id,media_url:url,media_type:type,storage_path:path});if(ins.error){await db().storage.from("stories").remove([path]);throw ins.error;}if(preview)URL.revokeObjectURL(preview);file=null;type=null;await storiesPage();say("تم نشر القصة بنجاح ✨");}catch(e){$("storyStatus").textContent="تعذر النشر: "+e.message;b.disabled=false;b.textContent="إعادة المحاولة";}};
 try{const r=await db().from("stories").select("id,user_id,media_url,media_type,storage_path,created_at,expires_at").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(60);if(r.error)throw r.error;const rows=r.data||[],ids=[...new Set(rows.map(x=>x.user_id))];let ps=[];if(ids.length){const q=await db().from("profiles").select("id,username,display_name,avatar_url").in("id",ids);if(q.error)throw q.error;ps=q.data||[];}const map=new Map(ps.map(x=>[x.id,x]));$("storyList").innerHTML=rows.length?rows.map(x=>storyCard(x,map.get(x.user_id))).join(""):'<div class="empty-state"><div class="big">🌙</div><strong>لا توجد قصص نشطة</strong><p>أضف صورة أو فيديو لتكون أول من يشارك لحظته.</p></div>';}catch(e){$("storyList").textContent="تعذر تحميل القصص: "+e.message;}
}

window.aramNavigate=(target)=>{if(target==="profile"){profilePage();return true;}if(target==="stories"){storiesPage();return true;}return false;};
})();