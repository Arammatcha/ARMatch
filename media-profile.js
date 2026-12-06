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
document.addEventListener("click",e=>{const p=e.target.closest("#aramProfileShortcut");if(p){e.preventDefault();e.stopImmediatePropagation();profilePage();return;}const n=e.target.closest("[data-page]");if(n&&n.dataset.page==="profile"){e.preventDefault();e.stopImmediatePropagation();profilePage();return;}if(n&&n.dataset.page==="stories"){e.preventDefault();e.stopImmediatePropagation();storiesPage();return;}const a=e.target.closest("[data-media]");if(a){e.preventDefault();e.stopImmediatePropagation();action(a);}},true);
window.addEventListener("aram:ready",()=>profile().then(home).catch(e=>console.error("Profile:",e.message)));

/* UI refinement: direct gallery choices and a richer home profile */
function home(p){
 injectProfileStyle();
 const n=p.display_name||p.username||"عضو أرام";
 const row=document.querySelector(".profile-row");
 if(row){
  row.innerHTML='<div class="avatar" id="avatarLetter">'+(p.avatar_url?'<img alt="الصورة الشخصية" src="'+esc(p.avatar_url)+'">':esc([...n][0]||"A"))+'</div><div class="aram-prof-meta"><strong id="profileName">'+esc(n)+'</strong><small>'+esc(me()?.email||"")+'</small><span>✦ عرض وتعديل ملفك الشخصي</span></div><button id="aramProfileShortcut" type="button">تعديل ✎</button>';
  row.onclick=profilePage;row.onkeydown=e=>{if(e.key==="Enter")profilePage();};
  $("aramProfileShortcut").onclick=e=>{e.stopPropagation();profilePage();};
 }
 $("welcomeName").textContent="أهلاً، "+n;
}
function injectProfileStyle(){
 if($("aramProfileCss"))return;
 const s=document.createElement("style");s.id="aramProfileCss";s.textContent='.profile-row{cursor:pointer;padding:14px;border-color:#d8b36a66;background:linear-gradient(120deg,#201c18,#111318);box-shadow:0 12px 28px #0005}.profile-row .avatar{width:64px;height:64px;flex:0 0 64px;overflow:hidden;border:2px solid #e5c77f;box-shadow:0 0 0 4px #d8b36a18}.profile-row .avatar img{width:100%;height:100%;object-fit:cover}.aram-prof-meta{flex:1;min-width:0}.aram-prof-meta strong,.aram-prof-meta small,.aram-prof-meta span{display:block}.aram-prof-meta small{margin-top:5px;color:#aaa;font-size:10px}.aram-prof-meta span{margin-top:6px;color:#d8b36a;font-size:10px}#aramProfileShortcut{border:1px solid #d8b36a66;border-radius:11px;padding:9px;background:#d8b36a16;color:#f3d99d;font-size:11px}.aram-story-compose{padding:15px;border:1px solid #d8b36a55;border-radius:18px;background:linear-gradient(145deg,#201d22,#11141b);display:grid;gap:12px}.aram-story-picks{display:grid;grid-template-columns:1fr 1fr;gap:10px}.aram-story-picks button{min-height:100px;border:1px solid #d8b36a55;border-radius:15px;background:linear-gradient(145deg,#2a2630,#171923);color:#f4dfb6;font-weight:bold;display:grid;place-content:center;justify-items:center;gap:7px}.aram-story-picks b{font-size:28px}.aram-story-picks small{color:#aaa;font-size:10px}.aram-story-preview{display:none}.aram-story-preview.show{display:grid;gap:10px}.aram-story-preview img,.aram-story-preview video{width:100%;max-height:320px;object-fit:contain;background:#050608;border-radius:12px}.aram-prof-editor{display:grid;gap:12px}.aram-prof-editor label{color:#dfc68f;font-size:12px}.aram-prof-editor input,.aram-prof-editor textarea{width:100%;padding:12px;border:1px solid #353943;border-radius:11px;background:#0c0e12;color:#f5f2eb}.aram-prof-preview{width:100px;height:100px;object-fit:cover;border-radius:50%;border:3px solid #d8b36a;margin:auto}';
 document.head.appendChild(s);
}
async function profilePage(){
 injectProfileStyle();page("ملفي الشخصي","عدّل صورتك واسمك ونبذتك التعريفية.",'<div class="feature-loading">جارٍ التحميل…</div>');
 try{
  const p=await profile();
  $("innerDetails").innerHTML='<section class="feature-card aram-prof-editor"><img id="aramPreview" class="aram-prof-preview" src="'+esc(p.avatar_url||"")+'" style="'+(p.avatar_url?"":"display:none")+'"><label>صورة البروفايل</label><input id="aramAvatar" type="file" accept="image/*"><label>الاسم الظاهر</label><input id="aramName" maxlength="40" value="'+esc(p.display_name||"")+'"><label>نبذة عنك</label><textarea id="aramBio" maxlength="160" rows="3">'+esc(p.bio||"")+'</textarea><small>معرّف أرام: '+esc(p.aram_id||p.username||"—")+'</small><button id="aramSave" class="feature-btn primary" type="button">حفظ التغييرات</button></section>';
  $("aramAvatar").onchange=e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>10*1024*1024){say("اختر صورة لا يتجاوز حجمها 10 ميغابايت.",true);e.target.value="";return;}const im=$("aramPreview");im.src=URL.createObjectURL(file);im.style.display="block";};
  $("aramSave").onclick=async()=>{const b=$("aramSave");b.disabled=true;b.textContent="جارٍ الحفظ…";try{let url=p.avatar_url;const file=$("aramAvatar").files?.[0];if(file){const suffix=ext(file);if(!["jpg","jpeg","png","webp","gif"].includes(suffix))throw Error("صيغة الصورة غير مدعومة.");const path=me().id+"/"+crypto.randomUUID()+"."+suffix;const up=await db().storage.from("avatars").upload(path,file,{contentType:file.type});if(up.error)throw up.error;url=db().storage.from("avatars").getPublicUrl(path).data.publicUrl;}const name=$("aramName").value.trim();if(!name)throw Error("اكتب الاسم الظاهر.");const r=await db().from("profiles").update({display_name:name,avatar_url:url,bio:$("aramBio").value.trim()}).eq("id",me().id);if(r.error)throw r.error;home({...p,display_name:name,avatar_url:url,bio:$("aramBio").value.trim()});say("تم تحديث الملف الشخصي.");await profilePage();}catch(e){say("تعذر الحفظ: "+e.message,true);}finally{if($("aramSave")){$("aramSave").disabled=false;$("aramSave").textContent="حفظ التغييرات";}}};
 }catch(e){say("تعذر تحميل الملف الشخصي: "+e.message,true);}
}
async function storiesPage(){
 injectProfileStyle();page("القصص","إضافة صورة أو فيديو مباشرة من استديو هاتفك.",'<section class="aram-story-compose"><strong style="color:#f2d99d">شارك لحظتك ✨</strong><div class="aram-story-picks"><button id="chooseStoryImage" type="button"><b>▧</b>إضافة صورة<small>من الاستديو</small></button><button id="chooseStoryVideo" type="button"><b>▶</b>إضافة فيديو<small>من الاستديو</small></button></div><input id="storyImageFile" type="file" accept="image/*" hidden><input id="storyVideoFile" type="file" accept="video/*" hidden><div id="storyPreview" class="aram-story-preview"><div id="storyPreviewMedia"></div><button id="storyPublish" class="feature-btn primary" type="button">نشر القصة الآن</button><button id="storyCancel" class="feature-btn" type="button">إلغاء</button></div><small id="storyStatus" style="color:#d8b36a">تختفي القصة بعد 24 ساعة · الصور 10MB · الفيديو 100MB</small></section><div id="storyList" class="feature-content">جارٍ تحميل القصص…</div>');
 let file=null,type=null,preview=null;
 $("chooseStoryImage").onclick=()=>$("storyImageFile").click();$("chooseStoryVideo").onclick=()=>$("storyVideoFile").click();
 const choose=(f,t)=>{if(!f)return;if(!f.type.startsWith(t+"/")){say(t==="image"?"اختر صورة.":"اختر فيديو.",true);return;}if(f.size>(t==="image"?10:100)*1048576){say("حجم الملف أكبر من الحد المسموح.",true);return;}file=f;type=t;if(preview)URL.revokeObjectURL(preview);preview=URL.createObjectURL(f);$("storyPreviewMedia").innerHTML=t==="image"?'<img src="'+preview+'" alt="معاينة القصة">':'<video controls playsinline src="'+preview+'"></video>';$("storyPreview").classList.add("show");$("storyStatus").textContent="جاهز للنشر";};
 $("storyImageFile").onchange=e=>choose(e.target.files?.[0],"image");$("storyVideoFile").onchange=e=>choose(e.target.files?.[0],"video");
 $("storyCancel").onclick=()=>{file=null;type=null;if(preview)URL.revokeObjectURL(preview);preview=null;$("storyPreview").classList.remove("show");$("storyPreviewMedia").innerHTML="";$("storyImageFile").value="";$("storyVideoFile").value="";};
 $("storyPublish").onclick=async()=>{if(!file)return;const b=$("storyPublish");b.disabled=true;b.textContent="جارٍ النشر…";$("storyStatus").textContent="يتم رفع الوسائط…";try{const suffix=ext(file),path=me().id+"/"+crypto.randomUUID()+"."+suffix;const up=await db().storage.from("stories").upload(path,file,{contentType:file.type});if(up.error)throw up.error;const url=db().storage.from("stories").getPublicUrl(path).data.publicUrl;const ins=await db().from("stories").insert({user_id:me().id,media_url:url,media_type:type,storage_path:path});if(ins.error){await db().storage.from("stories").remove([path]);throw ins.error;}if(preview)URL.revokeObjectURL(preview);file=null;type=null;await storiesPage();say("تم نشر القصة بنجاح ✨");}catch(e){$("storyStatus").textContent="تعذر النشر: "+e.message;b.disabled=false;b.textContent="إعادة المحاولة";}};
 try{const r=await db().from("stories").select("id,user_id,media_url,media_type,storage_path,created_at,expires_at").gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(60);if(r.error)throw r.error;const rows=r.data||[],ids=[...new Set(rows.map(x=>x.user_id))];let ps=[];if(ids.length){const q=await db().from("profiles").select("id,username,display_name,avatar_url").in("id",ids);if(q.error)throw q.error;ps=q.data||[];}const map=new Map(ps.map(x=>[x.id,x]));$("storyList").innerHTML=rows.length?rows.map(x=>storyCard(x,map.get(x.user_id))).join(""):'<div class="empty-state"><div class="big">🌙</div><strong>لا توجد قصص نشطة</strong><p>أضف صورة أو فيديو لتكون أول من يشارك لحظته.</p></div>';}catch(e){$("storyList").textContent="تعذر تحميل القصص: "+e.message;}
}

})();