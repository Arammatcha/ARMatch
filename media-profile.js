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
 page("ملفي الشخصي","حدّث صورتك واسمك ونبذتك.",'<div class="feature-loading">جارٍ التحميل…</div>');
 try{const p=await profile();$("innerDetails").innerHTML=
 '<section class="feature-card" style="display:grid;gap:12px">'+
 (p.avatar_url?'<img src="'+esc(p.avatar_url)+'" style="width:90px;height:90px;object-fit:cover;border-radius:50%">':'')+
 '<label>صورة البروفايل</label><input id="aramAvatar" type="file" accept="image/jpeg,image/png,image/webp,image/gif">'+
 '<label>الاسم الظاهر</label><input id="aramName" maxlength="40" value="'+esc(p.display_name||"")+'">'+
 '<label>نبذة عنك</label><textarea id="aramBio" maxlength="160" rows="3">'+esc(p.bio||"")+'</textarea>'+
 '<button id="aramSave" class="feature-btn primary" type="button">حفظ الملف الشخصي</button></section>';
 $("aramSave").onclick=async()=>{const btn=$("aramSave");btn.disabled=true;try{let url=p.avatar_url;const f=$("aramAvatar").files[0];if(f){if(!["jpg","jpeg","png","webp","gif"].includes(ext(f))||!f.type.startsWith("image/"))throw Error("اختر صورة JPG أو PNG أو WEBP أو GIF.");if(f.size>10*1024*1024)throw Error("الصورة أكبر من 10 ميغابايت.");const path=me().id+"/"+crypto.randomUUID()+"."+ext(f);const up=await db().storage.from("avatars").upload(path,f,{contentType:f.type});if(up.error)throw up.error;url=db().storage.from("avatars").getPublicUrl(path).data.publicUrl;}
 const name=$("aramName").value.trim();if(!name)throw Error("اكتب الاسم الظاهر.");const r=await db().from("profiles").update({display_name:name,avatar_url:url,bio:$("aramBio").value.trim()}).eq("id",me().id);if(r.error)throw r.error;home({...p,display_name:name,avatar_url:url});say("تم حفظ ملفك الشخصي بنجاح.");await profilePage();
 }catch(e){say("تعذر الحفظ: "+e.message,true);}finally{btn.disabled=false;}};
 }catch(e){say("تعذر تحميل الملف الشخصي: "+e.message,true);}
}
function storyCard(s,p){const n=p?.display_name||p?.username||"عضو أرام";const media=s.media_type==="video"?'<video controls playsinline preload="metadata" style="width:100%;max-height:420px" src="'+esc(s.media_url)+'"></video>':'<img loading="lazy" style="width:100%;max-height:420px;object-fit:contain" src="'+esc(s.media_url)+'" alt="قصة">';
 return '<article class="feature-card" style="display:grid;gap:10px"><strong>'+esc(n)+'</strong>'+media+'<small>تنتهي خلال 24 ساعة</small>'+
 (s.user_id===me().id?'<button class="feature-btn" data-media="delete" data-id="'+esc(s.id)+'" data-path="'+esc(s.storage_path||"")+'">حذف قصتي</button>':'')+
 '<div class="feature-actions"><button class="feature-btn" data-media="like" data-id="'+esc(s.id)+'">♡ إعجاب</button><button class="feature-btn" data-media="view" data-id="'+esc(s.id)+'">مشاهدة</button><button class="feature-btn" data-media="comment" data-id="'+esc(s.id)+'">تعليق</button></div></article>';}
async function storiesPage(){
 page("القصص","انشر صورة أو فيديو من هاتفك. تختفي القصص بعد 24 ساعة.",'<form id="storyUpload" class="feature-form"><b>أضف قصة</b><input id="storyFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" required><small>الصور حتى 10MB والفيديو حتى 100MB.</small><button id="storySend" class="feature-btn primary">نشر القصة</button></form><div id="storyList" class="feature-content">جارٍ تحميل القصص…</div>');
 $("storyUpload").onsubmit=async e=>{e.preventDefault();const f=$("storyFile").files[0],b=$("storySend");if(!f)return;const video=f.type.startsWith("video/");if(!(video?["mp4","webm","mov"]:["jpg","jpeg","png","webp","gif"]).includes(ext(f))||(!video&&!f.type.startsWith("image/")))return say("صيغة الملف غير مدعومة.",true);if(f.size>(video?100:10)*1024*1024)return say("حجم الملف أكبر من الحد المسموح.",true);b.disabled=true;b.textContent="جارٍ الرفع…";
 try{const path=me().id+"/"+crypto.randomUUID()+"."+ext(f);const up=await db().storage.from("stories").upload(path,f,{contentType:f.type});if(up.error)throw up.error;const url=db().storage.from("stories").getPublicUrl(path).data.publicUrl;const ins=await db().from("stories").insert({user_id:me().id,media_url:url,media_type:video?"video":"image",storage_path:path});if(ins.error){await db().storage.from("stories").remove([path]);throw ins.error;}await storiesPage();say("تم نشر قصتك بنجاح ✨");}catch(err){say("تعذر نشر القصة: "+err.message,true);}finally{if($("storySend")){$("storySend").disabled=false;$("storySend").textContent="نشر القصة";}}};
 try{const r=await db().from("stories").select("id,user_id,media_url,media_type,storage_path,created_at,expires_at").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(60);if(r.error)throw r.error;const ss=r.data||[],ids=[...new Set(ss.map(s=>s.user_id))];let ps=[];if(ids.length){const q=await db().from("profiles").select("id,username,display_name,avatar_url").in("id",ids);if(q.error)throw q.error;ps=q.data||[];}const map=new Map(ps.map(p=>[p.id,p]));$("storyList").innerHTML=ss.length?ss.map(s=>storyCard(s,map.get(s.user_id))).join(""):'<div class="empty-state"><div class="big">🌙</div><strong>لا توجد قصص نشطة</strong><p>كن أول من يشارك لحظته.</p></div>';}catch(e){$("storyList").textContent="تعذر تحميل القصص: "+e.message;}
}
async function action(el){const a=el.dataset.media,id=el.dataset.id,u=me();try{if(a==="delete"){if(!confirm("حذف القصة؟"))return;const d=await db().from("stories").delete().eq("id",id).eq("user_id",u.id);if(d.error)throw d.error;if(el.dataset.path)await db().storage.from("stories").remove([el.dataset.path]);return storiesPage();}
 if(a==="like"){const r=await db().from("story_likes").insert({story_id:id,user_id:u.id});if(r.error&&r.error.code!=="23505")throw r.error;say("تم تسجيل الإعجاب.");}
 if(a==="view"){const r=await db().from("story_views").insert({story_id:id,viewer_id:u.id});if(r.error&&!r.error.message.toLowerCase().includes("duplicate"))throw r.error;say("تم تسجيل المشاهدة.");}
 if(a==="comment"){const t=prompt("اكتب تعليقك:");if(!t?.trim())return;const r=await db().from("story_comments").insert({story_id:id,user_id:u.id,content:t.trim().slice(0,500)});if(r.error)throw r.error;say("تم نشر التعليق.");}
 }catch(e){say("تعذر تنفيذ العملية: "+e.message,true);}}
document.addEventListener("click",e=>{const p=e.target.closest("#aramProfileShortcut");if(p){e.preventDefault();e.stopImmediatePropagation();profilePage();return;}const n=e.target.closest("[data-page]");if(n&&n.dataset.page==="stories"){e.preventDefault();e.stopImmediatePropagation();storiesPage();return;}const a=e.target.closest("[data-media]");if(a){e.preventDefault();e.stopImmediatePropagation();action(a);}},true);
window.addEventListener("aram:ready",()=>profile().then(home).catch(e=>console.error("Profile:",e.message)));
})();