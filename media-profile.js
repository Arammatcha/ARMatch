/* ARAM CHAT media + profile module */
(function(){
"use strict";
const $=id=>document.getElementById(id), db=()=>window.aramDb, me=()=>window.aramUser;
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say=(s,bad)=>{const e=$("innerDescription");if(e){e.textContent=s;e.style.color=bad?"#ff9c9c":"#e4ce9e";}};
const page=(title,desc,html)=>{$("homePage").classList.add("hidden");$("innerPage").classList.remove("hidden");$("innerTitle").textContent=title;$("innerDescription").textContent=desc;$("innerIcon").textContent="✦";$("innerStatus").textContent="";$("innerDetails").className="feature-content";$("innerDetails").innerHTML=html;};
const ext=f=>(f.name.split(".").pop()||"").toLowerCase();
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
    '<section class="aram-wallet-card"><span class="aram-wallet-symbol">◆</span><div class="aram-wallet-copy"><small>رصيد عملات أرام</small><b>'+(balance===null?"غير متاح":balance.toLocaleString()+" 🪙")+'</b></div><button type="button" class="aram-wallet-link" data-profile-action="wallet">محفظتي ↗</button></section>'+
    '<section class="aram-profile-panel"><div class="aram-panel-heading"><div><small>YOUR CONTROL CENTER</small><h3>أدواتك اليومية</h3></div><i>✦</i></div><div class="aram-action-grid">'+
      tile("◉","الزوار","visitors")+tile("♧","العائلة","family")+tile("✧","الوكالات","agents")+tile("▣","المهام","tasks")+
      tile("↗","دعوة الأصدقاء","invite")+tile("♛","المستوى","levels")+tile("ID","الآيدي","id")+tile("♡","الداعمون","supporters")+
    '</div></section>'+
    '<section class="aram-profile-panel"><div class="aram-panel-heading"><div><small>PLAY · CONNECT · WIN</small><h3>عالم الألعاب والغرف</h3></div><i>♢</i></div><div class="aram-action-grid">'+
      tile("🎮","ساحة الألعاب","games")+tile("🎙","الغرف الصوتية","rooms")+tile("🎁","الهدايا","gifts")+tile("✦","القصص","stories")+
    '</div></section>'+
    '<section class="aram-profile-panel"><div class="aram-panel-heading"><div><small>MEMBERSHIP & COLLECTION</small><h3>المزايا والمقتنيات</h3></div><i>◈</i></div><div class="aram-service-list">'+
      row("♛","مركز VIP","اكتشف مزايا العضوية","vip")+row("▤","متجر أرام","العناصر والهدايا المتاحة","store")+row("▣","حقيبتي","مقتنياتك وهداياك","bag")+row("⚙","الإعدادات","إدارة حسابك وتجربتك","settings")+row("✉","خدمة العملاء","تواصل مع فريق أرام","support")+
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

})();