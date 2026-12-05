/* ARAM CHAT - feature layer
 * Uses the existing Supabase client and existing RLS policies.
 * No privileged keys are used in the browser.
 */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const message = (text, error = false) => {
    const host = $("innerDescription");
    if (!host) return;
    host.textContent = text;
    host.style.color = error ? "#ff9c9c" : "";
  };
  const db = () => window.aramDb || null;
  const user = () => window.aramUser || null;
  const host = () => $("innerPage");

  function setPage(title, description, body) {
    $("innerTitle").textContent = title;
    $("innerDescription").textContent = description;
    $("innerIcon").textContent = "✦";
    $("innerStatus").textContent = "";
    $("innerDetails").innerHTML = body;
    $("innerDetails").className = "feature-content";
  }
  function giftArtwork(gift = {}) {
    const key = String((gift.id || "") + " " + (gift.title || "")).toLowerCase();
    const shapes = [
      [/rose|وردة|زهرة/, "rose", '<path d="M50 83 C49 66 55 53 51 38" fill="none" stroke="url(#leaf)" stroke-width="4" stroke-linecap="round"/><path d="M51 67 C32 53 25 64 42 73 M52 62 C68 47 79 59 60 70" fill="url(#leaf)"/><g fill="url(#petal)" stroke="#ffd5df" stroke-width="1.2"><path d="M50 48 C26 42 28 16 46 20 C54 5 72 18 61 35 C77 43 64 58 50 48Z"/><path d="M49 45 C35 32 44 17 54 26 C66 34 58 47 49 45Z" fill="#f7a0b8"/><path d="M50 43 C43 34 50 27 56 32 C61 39 55 45 50 43Z" fill="#ffe1a5"/></g>'],
      [/coffee|قهوة|كوب/, "coffee", '<path d="M25 34 H72 V66 Q70 80 57 80 H41 Q25 78 25 64Z" fill="url(#gold)" stroke="#fff0cb" stroke-width="2.5"/><path d="M72 43 H80 Q91 43 86 58 Q83 66 72 64" fill="none" stroke="#e8c98c" stroke-width="5"/><path d="M30 43 H67" stroke="#fff4dc" stroke-width="2" opacity=".7"/><path d="M39 28 Q31 16 40 8 M52 27 Q45 13 54 6 M65 28 Q59 17 68 9" fill="none" stroke="#d7c6ff" stroke-width="3" stroke-linecap="round"/><path d="M38 56 Q49 48 61 56" fill="none" stroke="#8b4f2e" stroke-width="3"/>'],
      [/heart|قلب/, "heart", '<path d="M50 81 C39 70 14 51 18 31 C21 12 43 12 50 29 C58 11 81 14 83 32 C85 52 61 71 50 81Z" fill="url(#ruby)" stroke="#ffd4df" stroke-width="2.5"/><path d="M29 29 Q35 20 43 29" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M50 35 L55 46 L67 48 L58 56 L60 68 L50 62 L40 68 L42 56 L33 48 L45 46Z" fill="#ffd989" opacity=".9"/>'],
      [/crown|تاج/, "crown", '<path d="M14 36 L31 48 L49 14 L68 48 L86 31 L78 76 H22Z" fill="url(#gold)" stroke="#fff0bc" stroke-width="2.8" stroke-linejoin="round"/><path d="M22 61 H78 V76 H22Z" fill="#9d6428"/><path d="M22 65 H78" stroke="#fff1c6" stroke-width="2"/><path d="M31 48 L35 63 M49 15 L50 63 M68 48 L64 63" stroke="#fff5d8" stroke-width="2" opacity=".8"/><circle cx="50" cy="48" r="7" fill="#9b70dc" stroke="#fff" stroke-width="2"/><circle cx="30" cy="39" r="4" fill="#74dbe9"/><circle cx="70" cy="39" r="4" fill="#f18ba7"/>'],
      [/diamond|ألماس|الماسة/, "diamond", '<path d="M18 34 L34 14 H67 L83 34 L50 83Z" fill="url(#ice)" stroke="#f1ffff" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 34 H83 M34 14 L42 34 L50 83 L59 34 L67 14 M34 14 L50 25 L67 14" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/><path d="M24 35 L50 78 L43 35Z" fill="#fff" opacity=".16"/><path d="M50 6 L53 15 L62 18 L53 21 L50 30 L47 21 L38 18 L47 15Z" fill="#fff"/>'],
      [/car|سيارة|سياره/, "car", '<path d="M15 57 L25 35 Q29 27 40 27 H63 Q72 27 77 38 L86 57 V69 H14Z" fill="url(#silver)" stroke="#fff0c6" stroke-width="2.5"/><path d="M34 33 H63 L73 51 H26Z" fill="url(#night)" stroke="#d9efff" stroke-width="2"/><path d="M17 57 H84" stroke="#ffe39c" stroke-width="3"/><path d="M20 62 H30 M70 62 H80" stroke="#fff5d2" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="69" r="8" fill="#10131b" stroke="#d8b66e" stroke-width="3"/><circle cx="69" cy="69" r="8" fill="#10131b" stroke="#d8b66e" stroke-width="3"/>'],
      [/castle|قلعة|قصر/, "castle", '<path d="M15 79 V39 H28 V23 H40 V39 H60 V23 H72 V39 H85 V79Z" fill="url(#castle)" stroke="#f7e4bd" stroke-width="2.5"/><path d="M39 79 V58 Q50 39 61 58 V79" fill="#25223b" stroke="#f4d58f" stroke-width="2.5"/><path d="M15 39 L21 18 L28 39 M72 39 L78 18 L85 39" fill="#d8b36a" stroke="#fff0c5" stroke-width="2"/><path d="M50 10 V29 M45 15 H55" stroke="#ffe9a8" stroke-width="2"/><path d="M8 81 H92" stroke="#e7c783" stroke-width="3" stroke-linecap="round"/>'],
      [/rocket|صاروخ/, "rocket", '<path d="M50 8 Q77 25 65 61 L50 79 L35 61 Q23 25 50 8Z" fill="url(#silver)" stroke="#fff1c8" stroke-width="2.5"/><path d="M35 54 L18 70 L38 66 M65 54 L82 70 L62 66" fill="#c76e91" stroke="#ffe1b0" stroke-width="2"/><circle cx="50" cy="39" r="9" fill="url(#ice)" stroke="#fff" stroke-width="3"/><path d="M43 74 L50 95 L57 74Z" fill="url(#flame)"/><path d="M50 79 L50 91" stroke="#fff5c8" stroke-width="2"/>'],
      [/lion|أسد|اسد/, "lion", '<path d="M50 5 C59 9 67 5 73 16 C88 17 94 32 86 45 C96 59 84 79 73 86 Q50 103 27 86 C16 79 4 59 14 45 C6 31 13 17 27 16 C34 5 42 9 50 5Z" fill="url(#mane)" stroke="#ffe4a7" stroke-width="2.8"/><path d="M18 34 Q27 14 40 22 M82 34 Q73 14 60 22 M14 53 Q24 39 29 47 M86 53 Q76 39 71 47 M24 76 Q35 66 38 76 M76 76 Q65 66 62 76" fill="none" stroke="#6e351d" stroke-width="5" stroke-linecap="round" opacity=".72"/><path d="M27 31 Q50 18 73 31 L70 68 Q64 84 50 88 Q36 84 30 68Z" fill="url(#lionface)" stroke="#ffe9bd" stroke-width="2.3"/><path d="M31 42 Q39 34 46 42 M54 42 Q61 34 69 42" fill="none" stroke="#6b351e" stroke-width="5" stroke-linecap="round"/><path d="M34 45 Q40 40 45 45 M55 45 Q61 40 66 45" fill="none" stroke="#fff1cf" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="40" cy="49" rx="3.1" ry="4.1" fill="#17151a"/><ellipse cx="60" cy="49" rx="3.1" ry="4.1" fill="#17151a"/><circle cx="41" cy="47.5" r="1.1" fill="#fff"/><circle cx="61" cy="47.5" r="1.1" fill="#fff"/><path d="M44 62 Q50 57 56 62 Q53 68 50 68 Q47 68 44 62Z" fill="#5a2c23" stroke="#f4c18a" stroke-width="1.2"/><path d="M50 68 Q47 76 39 74 M50 68 Q53 76 61 74" fill="none" stroke="#713d2b" stroke-width="2.2" stroke-linecap="round"/><path d="M29 63 L17 60 M29 68 L16 70 M71 63 L83 60 M71 68 L84 70" stroke="#fff0d0" stroke-width="1" opacity=".72"/><path d="M31 21 L36 7 L50 18 L64 7 L69 21 L62 29 H38Z" fill="url(#gold)" stroke="#fff2c8" stroke-width="2.2"/><circle cx="50" cy="20" r="4" fill="#a978dc" stroke="#fff" stroke-width="1.5"/><path d="M25 73 Q50 91 75 73 L84 96 H16Z" fill="url(#cape)" stroke="#f6d28a" stroke-width="2"/><path d="M50 81 V96 M31 82 L27 92 M69 82 L73 92" stroke="#ffe5a6" stroke-width="1.5" opacity=".8"/><path d="M19 39 L24 34 M81 39 L76 34 M21 58 L27 55 M79 58 L73 55" stroke="#f9d38c" stroke-width="1.3" opacity=".8"/>'],
      [/galaxy|كون|مجرة/, "galaxy", '<circle cx="50" cy="50" r="39" fill="url(#space)" stroke="#e9d7ff" stroke-width="1.5"/><ellipse cx="50" cy="50" rx="45" ry="17" transform="rotate(-28 50 50)" fill="none" stroke="#c5a8ff" stroke-width="3" opacity=".78"/><ellipse cx="50" cy="50" rx="34" ry="11" transform="rotate(-28 50 50)" fill="none" stroke="#fff0c0" stroke-width="1.2" opacity=".55"/><path d="M12 57 C22 20 66 9 82 31 C96 51 68 79 43 74 C20 69 23 45 43 34 C59 25 76 38 68 51 C62 62 48 61 45 52 C43 46 51 41 56 45" fill="none" stroke="url(#nebula)" stroke-width="13" stroke-linecap="round" opacity=".95"/><path d="M18 63 C34 83 70 78 84 52" fill="none" stroke="#66dff0" stroke-width="4" opacity=".45" filter="url(#softGlow)"/><circle cx="53" cy="49" r="8" fill="#fff4d1" filter="url(#softGlow)"/><circle cx="53" cy="49" r="3.5" fill="#fff"/><circle cx="25" cy="27" r="2.4" fill="#fff"/><circle cx="76" cy="69" r="2" fill="#fff"/><circle cx="69" cy="22" r="1.8" fill="#fff"/><circle cx="34" cy="78" r="1.5" fill="#fff"/><circle cx="83" cy="41" r="1.5" fill="#fff"/><path d="M49 7 L52 17 L62 20 L52 23 L49 33 L46 23 L36 20 L46 17Z" fill="#fff2cf"/><path d="M18 48 L21 54 L27 57 L21 60 L18 66 L15 60 L9 57 L15 54Z" fill="#e8d7ff" opacity=".8"/>']
    ];
    const match = shapes.find(([pattern]) => pattern.test(key));
    const slug = match ? match[1] : "royal";
    const art = match ? match[2] : '<path d="M50 9 L61 34 L88 38 L68 57 L73 85 L50 72 L27 85 L32 57 L12 38 L39 34Z" fill="url(#gold)" stroke="#fff0bf" stroke-width="2.5"/><circle cx="50" cy="48" r="11" fill="#9a78d9" stroke="#fff" stroke-width="2"/>';
    return '<span class="gift-object-shell gift-object-' + slug + '" role="img" aria-label="' +
      escapeHtml(gift.title || "هدية فاخرة") + '"><span class="gift-object-halo"></span>' +
      '<span class="gift-object-floor"></span><svg class="gift-svg gift-art-' + slug + '" viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2bd"/><stop offset=".32" stop-color="#e9c36e"/><stop offset=".68" stop-color="#a66a2e"/><stop offset="1" stop-color="#ffe6a1"/></linearGradient>' +
      '<linearGradient id="petal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0f4"/><stop offset=".4" stop-color="#f16b91"/><stop offset="1" stop-color="#8e244c"/></linearGradient>' +
      '<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8f0b5"/><stop offset="1" stop-color="#236a52"/></linearGradient>' +
      '<linearGradient id="ruby" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb3c7"/><stop offset=".4" stop-color="#e52e69"/><stop offset="1" stop-color="#78133e"/></linearGradient>' +
      '<linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#8beaff"/><stop offset="1" stop-color="#4266bd"/></linearGradient>' +
      '<linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#9caec9"/><stop offset=".7" stop-color="#384d6d"/><stop offset="1" stop-color="#e9d6a8"/></linearGradient>' +
      '<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fe4f5"/><stop offset="1" stop-color="#19284c"/></linearGradient>' +
      '<linearGradient id="castle" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d6c2ff"/><stop offset=".55" stop-color="#7961ad"/><stop offset="1" stop-color="#33264f"/></linearGradient>' +
      '<linearGradient id="flame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff5bd"/><stop offset=".45" stop-color="#ff9d43"/><stop offset="1" stop-color="#d94a56"/></linearGradient>' +
      '<radialGradient id="mane"><stop stop-color="#f6d18a"/><stop offset=".6" stop-color="#b96a2f"/><stop offset="1" stop-color="#4d241d"/></radialGradient>' +
      '<radialGradient id="lionface"><stop stop-color="#ffe6b1"/><stop offset=".75" stop-color="#d99b52"/><stop offset="1" stop-color="#8b4b2a"/></radialGradient>' +
      '<linearGradient id="cape" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff6b73"/><stop offset=".5" stop-color="#a80f35"/><stop offset="1" stop-color="#4c102d"/></linearGradient>' +
      '<radialGradient id="space"><stop stop-color="#b89bff"/><stop offset=".18" stop-color="#6848b5"/><stop offset=".55" stop-color="#201b4d"/><stop offset="1" stop-color="#080d22"/></radialGradient><filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="nebula" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0c0"/><stop offset=".25" stop-color="#e8a4ff"/><stop offset=".58" stop-color="#8067ee"/><stop offset="1" stop-color="#42d9e6"/></linearGradient></defs>' +
      '<circle cx="50" cy="50" r="46" fill="#fff" opacity=".025"/><circle cx="50" cy="50" r="44" fill="none" stroke="#f4d58b" stroke-width=".8" opacity=".35"/>' +
      '<g filter="drop-shadow(0 8px 5px #000b)">' + art + '</g>' +
      '<path d="M13 87 Q50 96 87 87" fill="none" stroke="#f3d58d" stroke-width="1.4" opacity=".65"/>' +
      '<path d="M13 15 L16 20 L21 22 L16 24 L13 29 L11 24 L6 22 L11 20Z M84 73 L86 77 L90 79 L86 81 L84 85 L82 81 L78 79 L82 77Z" fill="#fff0bd" opacity=".9"/></svg></span>';
  }

  function card(title, body, meta = "") {
    return '<article class="feature-card"><div class="feature-card-head"><strong>' +
      escapeHtml(title) + '</strong><small>' + escapeHtml(meta) +
      '</small></div><div>' + body + '</div></article>';
  }
  function button(label, action, attrs = "") {
    return '<button type="button" class="feature-btn" data-action="' + action + '" ' + attrs + '>' +
      escapeHtml(label) + '</button>';
  }

  async function storiesPage() {
    setPage("القصص", "قصص الأصدقاء النشطة — تختفي تلقائياً بعد 24 ساعة.", '<div class="feature-loading">جارٍ تحميل القصص…</div>');
    const client = db();
    if (!client) return message("تعذر الاتصال بقاعدة البيانات.", true);
    const { data, error } = await client.from("stories")
      .select("id,user_id,media_url,media_type,created_at,expires_at")
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(50);
    if (error) return message("تعذر تحميل القصص: " + error.message, true);
    const stories = data || [];
    const list = stories.length ? stories.map(s => card(
      "قصة " + s.media_type,
      '<a href="' + escapeHtml(s.media_url) + '" target="_blank" rel="noopener noreferrer">فتح الوسائط</a>' +
      '<div class="feature-actions">' +
      button("إعجاب", "story-like", 'data-id="' + escapeHtml(s.id) + '"') +
      button("تعليق", "story-comment", 'data-id="' + escapeHtml(s.id) + '"') +
      button("مشاهدة", "story-view", 'data-id="' + escapeHtml(s.id) + '"') +
      '</div><small>تنتهي: ' + new Date(s.expires_at).toLocaleString() + '</small>',
      new Date(s.created_at).toLocaleString()
    )).join("") : '<p class="feature-empty">لا توجد قصص نشطة حالياً.</p>';
    const form = '<form id="storyCreateForm" class="feature-form"><label>رابط صورة أو فيديو HTTPS</label>' +
      '<input name="media_url" type="url" required placeholder="https://…" pattern="https://.+" />' +
      '<label>نوع الوسائط</label><select name="media_type"><option value="image">صورة</option><option value="video">فيديو</option></select>' +
      '<button class="feature-btn primary" type="submit">نشر قصة</button></form>';
    $("innerDetails").innerHTML = form + list;
    $("storyCreateForm").addEventListener("submit", createStory);
  }

  async function createStory(event) {
    event.preventDefault();
    const client = db(), current = user();
    if (!client || !current) return;
    const form = new FormData(event.currentTarget);
    const url = String(form.get("media_url") || "").trim();
    if (!url.startsWith("https://")) return message("يجب أن يبدأ رابط الوسائط بـ HTTPS.", true);
    const { error } = await client.from("stories").insert({
      user_id: current.id, media_url: url, media_type: form.get("media_type")
    });
    if (error) return message("تعذر نشر القصة: " + error.message, true);
    await storiesPage();
  }

  async function storyAction(action, id) {
    const client = db(), current = user();
    if (!client || !current) return;
    if (action === "story-like") {
      const { error } = await client.from("story_likes").insert({ story_id: id, user_id: current.id });
      if (error && !String(error.message).toLowerCase().includes("duplicate"))
        return message("تعذر تسجيل الإعجاب: " + error.message, true);
      return message("تم تسجيل إعجابك.");
    }
    if (action === "story-view") {
      const { error } = await client.from("story_views").insert({ story_id: id, viewer_id: current.id });
      if (error && !String(error.message).toLowerCase().includes("duplicate"))
        return message("تعذر تسجيل المشاهدة: " + error.message, true);
      return message("تم تسجيل المشاهدة.");
    }
    const content = window.prompt("اكتب تعليقك على القصة:");
    if (!content || !content.trim()) return;
    const { error } = await client.from("story_comments").insert({
      story_id: id, user_id: current.id, content: content.trim().slice(0, 500)
    });
    if (error) return message("تعذر إضافة التعليق: " + error.message, true);
    message("تم نشر تعليقك.");
  }

  async function roomsPage() {
    setPage("الغرف الصوتية", "تصفح الغرف العامة وانضم إليها. واجهة الصوت الحي تحتاج تفعيل مزود صوت آمن قبل تشغيل المايك.", '<div class="feature-loading">جارٍ تحميل الغرف…</div>');
    const client = db();
    if (!client) return message("تعذر الاتصال بقاعدة البيانات.", true);
    const { data, error } = await client.from("rooms")
      .select("id,title,description,created_at,created_by,is_public,is_active")
      .eq("is_public", true).eq("is_active", true).order("created_at", { ascending: false }).limit(50);
    if (error) return message("تعذر تحميل الغرف: " + error.message, true);
    const list = (data || []).map(r => card(
      r.title,
      '<p>' + escapeHtml(r.description || "غرفة أصدقاء ارام شات") + '</p>' +
      button("انضم إلى الغرفة", "room-join", 'data-id="' + escapeHtml(r.id) + '"'),
      new Date(r.created_at).toLocaleString()
    )).join("") || '<p class="feature-empty">لا توجد غرف عامة حالياً. أنشئ أول غرفة!</p>';
    const form = '<form id="roomCreateForm" class="feature-form"><label>اسم الغرفة</label>' +
      '<input name="title" maxlength="60" minlength="2" required placeholder="مثلاً: سهرة الأصدقاء" />' +
      '<label>وصف الغرفة</label><input name="description" maxlength="300" placeholder="وصف مختصر" />' +
      '<button class="feature-btn primary" type="submit">إنشاء غرفة عامة</button></form>';
    $("innerDetails").innerHTML = form + list;
    $("roomCreateForm").addEventListener("submit", createRoom);
  }

  async function createRoom(event) {
    event.preventDefault();
    const client = db(), current = user();
    if (!client || !current) return;
    const form = new FormData(event.currentTarget);
    const { data, error } = await client.from("rooms").insert({
      title: String(form.get("title") || "").trim(),
      description: String(form.get("description") || "").trim(),
      created_by: current.id, is_public: true, is_active: true
    }).select("id").single();
    if (error) return message("تعذر إنشاء الغرفة: " + error.message, true);
    const joined = await client.from("room_members").insert({
      room_id: data.id, user_id: current.id, role: "host", is_muted: true
    });
    if (joined.error) return message("أنشئت الغرفة لكن تعذر تسجيل دخولك إليها: " + joined.error.message, true);
    await roomsPage();
  }

  let activeRoomChannel = null;

  async function renderRoomMembers(id) {
    const { data: members, error } = await db().from("room_members")
      .select("user_id,role,seat,is_muted,joined_at").eq("room_id", id).order("joined_at");
    const seatsTarget = $("roomSeatGrid"), namesTarget = $("roomMemberNames");
    if (error) {
      if (seatsTarget) seatsTarget.textContent = "تعذر تحديث المقاعد: " + error.message;
      if (namesTarget) namesTarget.textContent = "تعذر تحديث الأعضاء.";
      return;
    }
    const ids = (members || []).map(m => m.user_id);
    let profiles = [];
    if (ids.length) {
      const result = await db().from("profiles").select("id,display_name,username,avatar_url").in("id", ids);
      if (result.error) { if (seatsTarget) seatsTarget.textContent = "تعذر تحميل صور الأعضاء."; return; }
      profiles = result.data || [];
    }
    const byId = new Map(profiles.map(p => [p.id, p]));
    const currentId = user().id;
    if (seatsTarget) {
      const occupied = new Map((members || []).filter(m => m.seat).map(m => [Number(m.seat),m]));
      seatsTarget.innerHTML = Array.from({length:12},(_,i) => {
        const seatNo = i + 1, member = occupied.get(seatNo), p = member ? (byId.get(member.user_id) || {}) : {};
        const name = member ? (p.display_name || p.username || "ضيف") : "مقعد فارغ";
        const avatar = p.avatar_url && /^https:\/\//i.test(p.avatar_url)
          ? '<img src="' + escapeHtml(p.avatar_url) + '" alt="" loading="lazy">'
          : '<span>' + (member ? '✦' : '＋') + '</span>';
        const own = member && member.user_id === currentId;
        const action = member
          ? (own ? '<button type="button" class="seat-action" data-action="seat-release" data-room-id="' + escapeHtml(id) + '">إخلاء</button>'
            : '<span class="seat-state">مشغول</span>')
          : '<button type="button" class="seat-action" data-action="seat-claim" data-room-id="' + escapeHtml(id) + '" data-seat="' + seatNo + '">اجلس هنا</button>';
        return '<div class="dream-seat ' + (member ? 'occupied' : 'empty') + (own ? ' mine' : '') + '">' +
          '<div class="seat-number">مقعد ' + seatNo + '</div><div class="seat-avatar">' + avatar + '</div>' +
          '<strong>' + escapeHtml(name) + '</strong><small>' + (member ? (member.is_muted ? '🎙 مكتوم' : '🎙 يتحدث') : 'بانتظارك') + '</small>' +
          action + '</div>';
      }).join("");
    }
    if (namesTarget) namesTarget.innerHTML = (members || []).map(m => {
      const p = byId.get(m.user_id) || {};
      const name = p.display_name || p.username || ("عضو " + m.user_id.slice(0,8));
      return '<div class="room-member-pill"><span class="member-dot"></span><strong>' + escapeHtml(name) +
        '</strong><small>' + (m.seat ? 'المقعد ' + m.seat : 'مستمع') + '</small></div>';
    }).join("") || '<p class="feature-empty">كن أول من ينضم إلى هذه الغرفة.</p>';
    const count = $("roomMemberCount");
    if (count) count.textContent = String((members || []).length);
  }

  async function setRoomSeat(roomId, seat) {
    const {error} = await db().rpc("set_room_seat", {p_room_id:roomId,p_seat:seat});
    if (error) {
      const known = {
        seat_already_taken: "سبقك عضو آخر إلى هذا المقعد، اختر مقعداً آخر.",
        room_membership_required: "يجب أن تكون داخل الغرفة أولاً.",
        invalid_seat: "رقم المقعد غير صالح."
      };
      const key = Object.keys(known).find(k => error.message.includes(k));
      return message(key ? known[key] : "تعذر تحديث المقعد: " + error.message,true);
    }
    await renderRoomMembers(roomId);
    message(seat ? "أصبحت جالساً على المقعد " + seat + " ✨" : "أخلَيت مقعدك.");
  }

  async function joinRoom(id) {
    const client = db(), current = user();
    if (!client || !current) return;
    const { error } = await client.from("room_members").upsert({
      room_id: id, user_id: current.id, role: "listener", is_muted: true
    }, { onConflict: "room_id,user_id", ignoreDuplicates: true });
    if (error) return message("تعذر الانضمام: " + error.message, true);
    const { data, error: roomError } = await client.from("rooms")
      .select("id,title,description").eq("id", id).maybeSingle();
    if (roomError || !data) return message("تعذر فتح الغرفة.", true);
    setPage(data.title, "أنت داخل الغرفة كمستمع. ستتحدث قائمة الأعضاء والموسيقى لحظياً؛ المايك الحي يحتاج مزود WebRTC آمن.", 
      '<section class="dream-room-hero"><div class="dream-room-orbit"></div><span class="dream-room-kicker">ARAM DREAM LOUNGE</span><h2>عالمك… مقعدك… لحظتك</h2><p>' + escapeHtml(data.description || "اجتمعوا، تحدثوا، وشاركوا أجمل اللحظات") + '</p><div class="dream-room-live"><i></i> غرفة حية · <b id="roomMemberCount">0</b> أعضاء</div></section>' +
      '<section class="dream-seats-panel"><div class="dream-section-head"><div><small>اختر مكانك</small><h3>✧ مقاعد النجوم ✧</h3></div><span>12 مقعداً</span></div><div id="roomSeatGrid" class="dream-seat-grid">جارٍ تجهيز المقاعد…</div>' +
      '<div class="dream-members"><h4>الحاضرون الآن</h4><div id="roomMemberNames" class="room-member-strip"></div></div></section>' +
      '<section class="dream-gift-stage"><div class="dream-section-head"><div><small>أرسل لحظة جميلة</small><h3>🎁 معرض الهدايا السحري</h3></div><span>تصل للجميع في الغرفة</span></div><div id="roomGiftArea" class="room-gift-grid">جارٍ تحضير الهدايا…</div></section>' +
      '<section class="dream-events-panel"><h3>⚡ لحظات الغرفة</h3><div id="roomLiveEvents">جارٍ تحميل اللحظات…</div>' +
      button("🎲 هدايا الحظ · 5 عملات", "lucky-play", 'data-room-id="' + escapeHtml(id) + '"') +
      button("مغادرة العالم", "room-leave", 'data-id="' + escapeHtml(id) + '"') + '</section>' +
      '<form id="roomMusicForm" class="feature-form"><strong>إضافة موسيقى مرخصة</strong>' +
      '<label>اسم المقطع</label><input name="title" maxlength="120" required />' +
      '<label>الفنان</label><input name="artist" maxlength="120" required />' +
      '<label>رابط ملف صوتي HTTPS</label><input name="media_url" type="url" pattern="https://.+" required placeholder="https://…" />' +
      '<label>مصدر الحقوق</label><select name="source"><option value="user_owned">أملك الحقوق</option><option value="public_domain">ملكية عامة</option><option value="licensed">مرخص</option></select>' +
      '<button class="feature-btn primary" type="submit">إضافة إلى قائمة التشغيل</button></form>' +
      '<h3>قائمة تشغيل الغرفة</h3><div id="roomMusicList" class="feature-content">جارٍ التحميل…</div>' +
      '<p class="feature-empty">التشغيل عبر مشغل المتصفح محلي حالياً؛ لم تتم مزامنة الصوت بين الأعضاء بعد.</p>');
    $("roomMusicForm").addEventListener("submit", addRoomMusic.bind(null,id));
    if (activeRoomChannel) await client.removeChannel(activeRoomChannel);
    activeRoomChannel = client.channel("room-live-" + id)
      .on("postgres_changes", {event:"*",schema:"public",table:"room_members",filter:"room_id=eq." + id}, () => renderRoomMembers(id))
      .on("postgres_changes", {event:"*",schema:"public",table:"room_music_queue",filter:"room_id=eq." + id}, () => renderRoomMusic(id))
      .on("postgres_changes", {event:"INSERT",schema:"public",table:"room_events",filter:"room_id=eq." + id}, () => renderRoomEvents(id))
      .subscribe();
    await renderRoomMembers(id);
    await renderRoomMusic(id);
    await renderRoomEvents(id);
    await renderRoomGiftTray(id);
  }

  async function renderRoomEvents(id) {
    const target = $("roomLiveEvents");
    if (!target) return;
    const {data,error} = await db().from("room_events")
      .select("id,event_type,payload,created_at").eq("room_id",id)
      .in("event_type",["lucky_win","gift_sent"]).order("created_at",{ascending:false}).limit(8);
    if (error) { target.textContent = "تعذر تحميل لحظات الغرفة."; return; }
    target.innerHTML = (data || []).map(event => {
      const p = event.payload || {};
      if (event.event_type === "gift_sent") {
        return '<article class="dream-event gift-event"><div class="event-gift-icon">' + giftArtwork({id:p.gift_id,title:p.gift_title,emoji:p.emoji}) +
          '</div><div><strong>' + escapeHtml(p.gift_title || "هدية جديدة") + '</strong><small>هدية وصلت إلى أحد الأصدقاء داخل الغرفة</small></div><span class="event-spark">✧</span></article>';
      }
      const winner = escapeHtml(p.winner_name || "أحد الأعضاء");
      const title = escapeHtml(p.reward_title || "شارك في هدايا الحظ");
      const won = Boolean(p.is_winner);
      return '<article class="dream-event ' + (won ? 'win-event' : '') + '"><div class="event-gift-icon">' +
        (won ? '⚡' : '🎲') + '</div><div><strong>' + winner + ' — ' + title + '</strong><small>' +
        (won ? '+' + Number(p.reward_coins || 0) + ' عملة ذهبية' : 'جولة حظ جديدة') + '</small></div></article>';
    }).join("") || '<p class="feature-empty">ستظهر الهدايا والفوز هنا مباشرة.</p>';
  }

  async function renderRoomGiftTray(roomId) {
    const target = $("roomGiftArea");
    if (!target) return;
    const [giftResult, memberResult] = await Promise.all([
      db().from("gifts_catalog").select("id,title,emoji,coin_price").eq("is_active",true).order("sort_order"),
      db().from("room_members").select("user_id").eq("room_id",roomId)
    ]);
    if (giftResult.error || memberResult.error) {
      target.textContent = "تعذر تحميل الهدايا أو أعضاء الغرفة.";
      return;
    }
    const memberIds = [...new Set((memberResult.data || []).map(m => m.user_id).filter(id => id !== user().id))];
    let profiles = [];
    if (memberIds.length) {
      const result = await db().from("profiles").select("id,display_name,username").in("id",memberIds);
      if (result.error) { target.textContent = "تعذر تحميل قائمة المستلمين."; return; }
      profiles = result.data || [];
    }
    const peopleOptions = '<option value="">إلى من؟</option>' + profiles.map(p =>
      '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.display_name || p.username || "عضو") + '</option>'
    ).join("");
    target.innerHTML = (giftResult.data || []).map(g =>
      '<article class="dream-gift-card"><div class="gift-art"><span class="gift-glow"></span>' + giftArtwork(g) + '<span class="gift-ribbon">✦</span></div><strong>' +
      escapeHtml(g.title) + '</strong><span class="gift-price">' + Number(g.coin_price) + ' 🪙</span>' +
      '<select id="room-gift-recipient-' + escapeHtml(g.id) + '" aria-label="مستلم الهدية">' + peopleOptions + '</select>' +
      button("أرسل الهدية", "room-gift-send", 'data-id="' + escapeHtml(g.id) + '" data-room-id="' + escapeHtml(roomId) + '"') +
      '</article>'
    ).join("") || '<p class="feature-empty">ستضاف هدايا جديدة قريباً.</p>';
  }

  async function renderRoomMusic(id) {
    const {data,error}=await db().from("room_music_queue").select("id,title,artist,media_url,source,created_at")
      .eq("room_id",id).eq("is_active",true).order("position").order("created_at");
    const target=$("roomMusicList");
    if (!target) return;
    if (error) { target.textContent="تعذر تحميل الموسيقى: "+error.message; return; }
    target.innerHTML=(data||[]).map(track=>card(
      track.title,
      '<p>'+escapeHtml(track.artist)+' · '+escapeHtml(track.source)+'</p>' +
      '<audio controls preload="none" style="width:100%" src="'+escapeHtml(track.media_url)+'"></audio>',
      new Date(track.created_at).toLocaleString()
    )).join("") || '<p class="feature-empty">قائمة التشغيل فارغة.</p>';
  }

  async function addRoomMusic(id,event) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const url=String(form.get("media_url")||"").trim();
    if (!url.startsWith("https://")) return message("يجب أن يكون رابط الصوت HTTPS.",true);
    const {error}=await db().from("room_music_queue").insert({
      room_id:id, added_by:user().id, title:String(form.get("title")||"").trim(),
      artist:String(form.get("artist")||"").trim(), media_url:url,
      source:form.get("source"), position:Date.now()%1000000, is_active:true
    });
    if (error) return message("تعذرت إضافة الموسيقى: "+error.message,true);
    event.currentTarget.reset();
    await renderRoomMusic(id);
  }

  async function leaveRoom(id) {
    if (activeRoomChannel) { await db().removeChannel(activeRoomChannel); activeRoomChannel = null; }
    const { error } = await db().from("room_members").delete().eq("room_id", id).eq("user_id", user().id);
    if (error) return message("تعذر مغادرة الغرفة: " + error.message, true);
    await roomsPage();
  }

  async function giftsPage() {
    setPage("متجر الهدايا الملكي", "اختر هدية استثنائية وأرسلها إلى أصدقائك — كل عملية إرسال تُنفّذ بأمان عبر قاعدة البيانات.", '<div class="feature-loading">جارٍ تجهيز متجر الهدايا…</div>');
    const [walletResult, giftsResult, peopleResult] = await Promise.all([
      db().from("wallet_balances").select("balance").eq("user_id", user().id).maybeSingle(),
      db().from("gifts_catalog").select("id,title,emoji,coin_price").eq("is_active", true).order("sort_order"),
      db().from("profiles").select("id,display_name,username,aram_id").neq("id", user().id).order("display_name").limit(100)
    ]);
    if (walletResult.error) return message("تعذر تحميل رصيدك: " + walletResult.error.message, true);
    if (giftsResult.error) return message("تعذر تحميل الهدايا: " + giftsResult.error.message, true);
    if (peopleResult.error) return message("تعذر تحميل قائمة الأصدقاء: " + peopleResult.error.message, true);
    const balance = walletResult.data ? Number(walletResult.data.balance) : 0;
    const people = peopleResult.data || [];
    const options = '<option value="">اختر المستلم</option>' + people.map(p =>
      '<option value="' + escapeHtml(p.id) + '">' +
      escapeHtml(p.display_name || p.username || ("عضو #" + (p.aram_id || ""))) +
      (p.aram_id ? " · ARAM " + escapeHtml(p.aram_id) : "") + '</option>'
    ).join("");
    const classify = (gift) => {
      const key = String((gift.title || "") + " " + (gift.emoji || "")).toLowerCase();
      if (/lion|أسد|اسد|galaxy|مجرة|كون|dragon|تنين|castle|قلعة|سيارة|car|يخت|طائرة/.test(key)) return "royal";
      if (/rose|وردة|زهرة|heart|قلب|love|حب|خاتم|ring/.test(key)) return "love";
      return "spark";
    };
    const featured = (giftsResult.data || []).find(g => /lion|أسد|اسد|galaxy|مجرة/.test(String(g.title || ""))) || (giftsResult.data || [])[0];
    const wallet = '<section class="gift-wallet-hero"><div class="gift-wallet-copy"><span class="gift-kicker">ARAM PREMIUM GIFTS</span><strong>محفظتك الملكية</strong><small>رصيدك جاهز لتصنع لحظة لا تُنسى</small></div><div class="gift-wallet-balance"><b>' + balance.toLocaleString() + '</b><span>🪙 عملة</span></div><span class="gift-wallet-orbit gift-orbit-a"></span><span class="gift-wallet-orbit gift-orbit-b"></span></section>';
    const featuredHtml = featured ? '<section class="gift-featured-stage"><div class="gift-featured-copy"><span class="gift-kicker">هدية اليوم المختارة</span><h3>' + escapeHtml(featured.title) + '</h3><p>تأثير ملكي يلفت الأنظار ويترك بصمة في الغرفة</p><strong>' + Number(featured.coin_price).toLocaleString() + ' 🪙</strong></div><div class="gift-featured-art"><span class="gift-featured-aura"></span>' + giftArtwork(featured) + '</div><span class="gift-featured-corner">✦</span></section>' : '';
    const gifts = (giftsResult.data || []).map(g => {
      const category = classify(g);
      const affordable = balance >= Number(g.coin_price);
      return '<article class="dream-gift-card gift-shop-card" data-gift-category="' + category + '"><div class="gift-card-topline"><span>' + (category === "royal" ? "✦ ملكية" : category === "love" ? "♡ رومانسية" : "✧ مميزة") + '</span><span class="gift-card-rarity">EXCLUSIVE</span></div><div class="gift-art"><span class="gift-glow"></span>' +
        giftArtwork(g) + '<span class="gift-ribbon">✦</span></div>' +
        '<strong>' + escapeHtml(g.title) + '</strong><span class="gift-price">' + Number(g.coin_price).toLocaleString() + ' 🪙</span>' +
        '<label for="gift-recipient-' + escapeHtml(g.id) + '">إهداء إلى</label>' +
        '<select id="gift-recipient-' + escapeHtml(g.id) + '" class="gift-recipient">' + options + '</select>' +
        button("إرسال الهدية", "gift-send", 'data-id="' + escapeHtml(g.id) + '"' +
        (!affordable || !people.length ? ' disabled' : '')) +
        '<small>' + (affordable ? 'جاهزة لتصل إلى صديقك' : 'ينقصك ' +
        (Number(g.coin_price)-balance).toLocaleString() + ' عملة') + '</small></article>';
    }).join("") || '<p class="feature-empty">لا توجد هدايا متاحة حالياً.</p>';
    $("innerDetails").innerHTML = wallet + featuredHtml +
      '<section class="dream-gift-shop"><div class="gift-shop-heading"><div><span class="gift-kicker">THE ARAM COLLECTION</span><h3>اختر هديتك الأسطورية</h3><p>تفاصيل لامعة، حضور ملكي، ولحظات لا تُنسى</p></div><span class="gift-count">' + (giftsResult.data || []).length + ' هدية</span></div>' +
      '<div class="gift-filter-bar" role="group" aria-label="تصنيف الهدايا"><button type="button" class="gift-filter active" data-gift-filter="all">الكل</button><button type="button" class="gift-filter" data-gift-filter="royal">الهدايا الملكية</button><button type="button" class="gift-filter" data-gift-filter="love">الرومانسية</button><button type="button" class="gift-filter" data-gift-filter="spark">المميزة</button></div>' +
      '<div class="dream-gift-grid">' + gifts + '</div></section>';
  }

  async function sendGift(giftId, trigger, roomId = null) {
    const recipientSelect = $(roomId ? "room-gift-recipient-" + giftId : "gift-recipient-" + giftId);
    const recipientId = recipientSelect && recipientSelect.value;
    if (!recipientId) return message("اختر صديقاً قبل إرسال الهدية.", true);
    if (recipientId === user().id) return message("لا يمكنك إرسال هدية إلى نفسك.", true);
    trigger.disabled = true;
    trigger.textContent = "جارٍ الإرسال…";
    const { data, error } = await db().rpc("send_gift", {
      p_recipient_id: recipientId,
      p_gift_id: giftId,
      p_room_id: roomId,
      p_request_id: crypto.randomUUID()
    });
    if (error) {
      trigger.disabled = false;
      trigger.textContent = "إرسال الهدية";
      const known = {
        insufficient_funds: "رصيدك غير كافٍ لهذه الهدية.",
        gift_unavailable: "هذه الهدية لم تعد متاحة.",
        recipient_not_found: "لم يتم العثور على المستلم."
      };
      const reason = Object.keys(known).find(k => error.message.includes(k));
      return message(reason ? known[reason] : "تعذر إرسال الهدية: " + error.message, true);
    }
    if (roomId) {
      await Promise.all([renderRoomGiftTray(roomId),renderRoomEvents(roomId)]);
      message("وصلت هديتك إلى الغرفة ✨ رصيدك الجديد: " + Number(data.sender_balance).toLocaleString() + " عملة.");
    } else {
      await giftsPage();
      message("تم إرسال الهدية بنجاح! رصيدك الجديد: " + Number(data.sender_balance).toLocaleString() + " عملة.");
    }
  }

  let activeConversationId = null;
  let activeChatChannel = null;

  async function chatsPage() {
    activeConversationId = null;
    if (activeChatChannel) { await db().removeChannel(activeChatChannel); activeChatChannel = null; }
    setPage("المحادثات", "محادثاتك الخاصة — اختر صديقاً لبدء محادثة.", '<div class="feature-loading">جارٍ تحميل المحادثات…</div>');
    const client = db(), current = user();
    const { data: memberships, error } = await client.from("conversation_members")
      .select("conversation_id,joined_at").eq("user_id", current.id).order("joined_at", { ascending: false });
    if (error) return message("تعذر تحميل المحادثات: " + error.message, true);
    const ids = (memberships || []).map(x => x.conversation_id);
    let conversations = [];
    if (ids.length) {
      const result = await client.from("conversations").select("id,created_at").in("id", ids).order("created_at", {ascending:false});
      if (result.error) return message("تعذر تحميل المحادثات: " + result.error.message, true);
      conversations = result.data || [];
    }
    const { data: profiles, error: profileError } = await client.from("profiles")
      .select("id,username,display_name,aram_id").neq("id", current.id).order("display_name").limit(40);
    if (profileError) return message("تعذر تحميل قائمة الأصدقاء: " + profileError.message, true);
    const convoHtml = conversations.map(x => card("محادثة خاصة", 
      button("فتح المحادثة", "chat-open", 'data-id="' + escapeHtml(x.id) + '"'),
      new Date(x.created_at).toLocaleString()
    )).join("") || '<p class="feature-empty">لا توجد محادثات بعد. ابدأ محادثتك الأولى من قائمة الأصدقاء.</p>';
    const peopleHtml = (profiles || []).map(p => card(
      p.display_name || p.username || ("عضو #" + (p.aram_id || "")),
      button("بدء محادثة", "chat-start", 'data-user-id="' + escapeHtml(p.id) + '"'),
      p.aram_id ? ("ARAM ID: " + p.aram_id) : (p.username || "")
    )).join("") || '<p class="feature-empty">لا يوجد أعضاء آخرون بعد.</p>';
    $("innerDetails").innerHTML = '<h3>محادثاتي</h3>' + convoHtml + '<h3>ابدأ محادثة جديدة</h3>' + peopleHtml;
  }

  async function startConversation(peerId) {
    const client = db(), current = user();
    if (!peerId || peerId === current.id) return;
    const id = crypto.randomUUID();
    const created = await client.from("conversations").insert({id, created_by: current.id});
    if (created.error) return message("تعذر إنشاء المحادثة: " + created.error.message, true);
    const members = await client.from("conversation_members").insert([
      {conversation_id:id,user_id:current.id},
      {conversation_id:id,user_id:peerId}
    ]);
    if (members.error) return message("تم إنشاء المحادثة لكن تعذرت إضافة المشاركين: " + members.error.message, true);
    await openConversation(id);
  }

  async function openConversation(id) {
    const client = db(), current = user();
    const allowed = await client.from("conversation_members").select("conversation_id")
      .eq("conversation_id", id).eq("user_id", current.id).maybeSingle();
    if (allowed.error || !allowed.data) return message("هذه المحادثة ليست ضمن عضويتك.", true);
    activeConversationId = id;
    if (activeChatChannel) await client.removeChannel(activeChatChannel);
    setPage("المحادثة الخاصة", "تُنقل الرسائل عبر اتصال HTTPS وتظهر فقط لأعضاء المحادثة وفق سياسات قاعدة البيانات؛ التشفير التام بين الطرفين غير مفعّل حالياً.", '<div class="feature-loading">جارٍ تحميل الرسائل…</div>');
    await refreshMessages();
    activeChatChannel = client.channel("chat-" + id)
      .on("postgres_changes", {event:"INSERT",schema:"public",table:"messages",filter:"conversation_id=eq." + id}, () => refreshMessages())
      .subscribe();
  }

  async function refreshMessages() {
    if (!activeConversationId) return;
    const {data,error} = await db().from("messages").select("id,sender_id,content,created_at")
      .eq("conversation_id",activeConversationId).order("created_at",{ascending:true}).limit(150);
    if (error) return message("تعذر تحميل الرسائل: " + error.message, true);
    const items = (data || []).map(m => card(
      m.sender_id === user().id ? "أنت" : "الطرف الآخر",
      '<p style="white-space:pre-wrap;overflow-wrap:anywhere">' + escapeHtml(m.content) + '</p>',
      new Date(m.created_at).toLocaleString()
    )).join("") || '<p class="feature-empty">ابدأ المحادثة بإرسال أول رسالة.</p>';
    $("innerDetails").innerHTML =
      button("العودة إلى المحادثات", "chat-back") +
      '<form id="messageForm" class="feature-form"><label>رسالتك</label><textarea name="content" rows="3" maxlength="4000" required placeholder="اكتب رسالتك هنا…"></textarea><button class="feature-btn primary" type="submit">إرسال الرسالة</button></form>' + items;
    $("messageForm").addEventListener("submit", sendMessage);
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = String(new FormData(event.currentTarget).get("content") || "").trim();
    if (!content || !activeConversationId) return;
    const {error} = await db().from("messages").insert({
      conversation_id:activeConversationId, sender_id:user().id, content:content.slice(0,4000)
    });
    if (error) return message("تعذر إرسال الرسالة: " + error.message, true);
    event.currentTarget.reset();
    await refreshMessages();
  }

  async function gamesPage() {
    setPage("هدايا الحظ", "الجولة تكلف 5 عملات. النتائج تُسحب داخل قاعدة البيانات، وتُعلن الجوائز في الغرف العامة النشطة.", '<div class="feature-loading">جارٍ تحميل غرفك…</div>');
    const {data: memberships,error: memberError} = await db().from("room_members")
      .select("room_id").eq("user_id",user().id);
    if (memberError) return message("تعذر تحميل عضوياتك: " + memberError.message,true);
    const ids = [...new Set((memberships || []).map(x => x.room_id))];
    if (!ids.length) {
      $("innerDetails").innerHTML = '<p class="feature-empty">انضم إلى غرفة عامة أولاً حتى تتمكن من لعب هدايا الحظ.</p>';
      return;
    }
    const {data: rooms,error} = await db().from("rooms")
      .select("id,title,description").in("id",ids).eq("is_public",true).eq("is_active",true);
    if (error) return message("تعذر تحميل الغرف: " + error.message,true);
    $("innerDetails").innerHTML = (rooms || []).map(r => card(
      r.title,
      '<p>' + escapeHtml(r.description || "العب جولة حظ مع أصدقائك داخل الغرفة.") + '</p>' +
      button("العب الآن · 5 عملات", "lucky-play", 'data-room-id="' + escapeHtml(r.id) + '"')
    )).join("") || '<p class="feature-empty">لا توجد غرف نشطة متاحة لك.</p>';
  }

  async function playLuckyDraw(roomId, trigger) {
    if (!roomId || !user()) return;
    trigger.disabled = true;
    trigger.textContent = "جارٍ سحب النتيجة…";
    const {data,error} = await db().rpc("play_lucky_draw", {
      p_room_id: roomId,
      p_request_id: crypto.randomUUID()
    });
    if (error) {
      trigger.disabled = false;
      trigger.textContent = "العب الآن · 5 عملات";
      const known = {
        insufficient_funds: "رصيدك لا يكفي. تحتاج إلى 5 عملات على الأقل.",
        room_membership_required: "يجب أن تكون عضواً في الغرفة.",
        room_unavailable: "هذه الغرفة غير متاحة حالياً."
      };
      const reason = Object.keys(known).find(k => error.message.includes(k));
      return message(reason ? known[reason] : "تعذر تنفيذ الجولة: " + error.message,true);
    }
    const won = Number(data.reward_coins || 0) > 0;
    trigger.disabled = false;
    trigger.textContent = "العب جولة أخرى · 5 عملات";
    const resultText = won
      ? "⚡ مبروك! " + data.reward_title + " — رصيدك الآن " + Number(data.balance).toLocaleString() + " عملة."
      : "🎲 " + data.reward_title + " — رصيدك الآن " + Number(data.balance).toLocaleString() + " عملة.";
    message(resultText,!won);
    if (document.getElementById("roomLiveEvents")) await renderRoomEvents(roomId);
  }

  async function render(page) {
    if (page !== "rooms" && activeRoomChannel) { await db().removeChannel(activeRoomChannel); activeRoomChannel = null; }
    if (page === "stories") return storiesPage();
    if (page === "rooms") return roomsPage();
    if (page === "gifts") return giftsPage();
    if (page === "chats") return chatsPage();
    if (page === "games") return gamesPage();
  }

  document.addEventListener("click", (event) => {
    const filter = event.target.closest("[data-gift-filter]");
    if (!filter) return;
    const selected = filter.dataset.giftFilter;
    document.querySelectorAll("[data-gift-filter]").forEach(button => {
      const active = button === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll(".dream-gift-card[data-gift-category]").forEach(card => {
      card.hidden = selected !== "all" && card.dataset.giftCategory !== selected;
    });
  });
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const { action, id } = el.dataset;
    if (action.startsWith("story-")) storyAction(action, id);
    if (action === "gift-send") sendGift(id, el);
    if (action === "room-gift-send") sendGift(id, el, el.dataset.roomId);
    if (action === "seat-claim") setRoomSeat(el.dataset.roomId, Number(el.dataset.seat));
    if (action === "seat-release") setRoomSeat(el.dataset.roomId, null);
    if (action === "lucky-play") playLuckyDraw(el.dataset.roomId, el);
    if (action === "room-join") joinRoom(id);
    if (action === "room-leave") leaveRoom(id);
    if (action === "chat-start") startConversation(el.dataset.userId);
    if (action === "chat-open") openConversation(id);
    if (action === "chat-back") chatsPage();
  });
  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-page]");
    if (!nav) return;
    const page = nav.dataset.page;
    if (page !== "home") setTimeout(() => render(page), 0);
  });
  window.addEventListener("aram:ready", () => {
    const userNow = user();
    if (userNow) render("home");
  });
})();
