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
      user_id: current.id, media_url: url, media_type: form.get("media_type"),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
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
    const { data: members } = await client.from("room_members")
      .select("user_id,role,seat,is_muted").eq("room_id", id);
    setPage(data.title, "أنت داخل الغرفة كمستمع. الصوت الحي غير مفعّل بعد لأن مزود WebRTC لم يُربط.", 
      '<div class="feature-card"><p>' + escapeHtml(data.description || "") + '</p><strong>الأعضاء: ' +
      ((members || []).length) + '</strong><p>المقاعد الصوتية: 12</p>' +
      button("مغادرة الغرفة", "room-leave", 'data-id="' + escapeHtml(id) + '"') +
      '</div><p class="feature-empty">لن يظهر زر تشغيل المايك حتى نجهز خدمة صوت آمنة ومفاتيحها على الخادم.</p>');
  }

  async function leaveRoom(id) {
    const { error } = await db().from("room_members").delete().eq("room_id", id).eq("user_id", user().id);
    if (error) return message("تعذر مغادرة الغرفة: " + error.message, true);
    await roomsPage();
  }

  async function giftsPage() {
    setPage("الهدايا والحظ", "كتالوج الهدايا متاح للعرض. الإرسال والسحب العشوائي يتطلبان محفظة ومعاملة خادمية آمنة لمنع التلاعب.", '<div class="feature-loading">جارٍ تحميل الهدايا…</div>');
    const { data, error } = await db().from("gifts_catalog")
      .select("id,title,emoji,coin_price").eq("is_active", true).order("sort_order");
    if (error) return message("تعذر تحميل الهدايا: " + error.message, true);
    $("innerDetails").innerHTML = (data || []).map(g => card(
      g.emoji + " " + g.title,
      '<strong>' + Number(g.coin_price) + ' عملة</strong><p class="feature-empty">الإرسال سيُفعّل بعد إنشاء المحفظة والتحقق الخادمي.</p>'
    )).join("") || '<p class="feature-empty">سيتم إضافة الهدايا إلى الكتالوج قريباً.</p>';
  }

  async function chatsPage() {
    setPage("المحادثات", "نظام الرسائل موجود في قاعدة البيانات، لكن إنشاء محادثة جديدة يحتاج إجراء خادم آمن وسياسات عضوية إضافية.", '<div class="feature-loading">جارٍ تحميل المحادثات…</div>');
    const { data, error } = await db().from("conversation_members")
      .select("conversation_id,joined_at").eq("user_id", user().id).order("joined_at", { ascending: false });
    if (error) return message("تعذر تحميل المحادثات: " + error.message, true);
    const ids = (data || []).map(x => x.conversation_id);
    if (!ids.length) return $("innerDetails").innerHTML = '<p class="feature-empty">لا توجد محادثات بعد. إنشاء المحادثات سيُفعّل بعد إضافة إجراء آمن للمشاركين.</p>';
    const { data: conversations, error: convError } = await db().from("conversations")
      .select("id,created_at").in("id", ids);
    if (convError) return message("تعذر تحميل المحادثات: " + convError.message, true);
    $("innerDetails").innerHTML = (conversations || []).map(c => card("محادثة", escapeHtml(c.id), new Date(c.created_at).toLocaleString())).join("");
  }

  async function render(page) {
    if (page === "stories") return storiesPage();
    if (page === "rooms") return roomsPage();
    if (page === "gifts") return giftsPage();
    if (page === "chats") return chatsPage();
    if (page === "games") return setPage("الألعاب", "سيتم بناء ألعاب الغرف بعد استقرار الصوت والغرف ونظام الرصيد.", '<p class="feature-empty">الألعاب غير مفعّلة بعد؛ لا نعرض لعبة وهمية أو نتائج غير حقيقية.</p>');
  }

  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const { action, id } = el.dataset;
    if (action.startsWith("story-")) storyAction(action, id);
    if (action === "room-join") joinRoom(id);
    if (action === "room-leave") leaveRoom(id);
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
