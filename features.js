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

  function installLuckStyles() {
    if ($("aram-luck-styles")) return;
    const style=document.createElement("style"); style.id="aram-luck-styles";
    style.textContent=`
      .luck-sheet-card{background:radial-gradient(ellipse at 50% 0%,#482b79,#1b1530 42%,#10121c 85%);border-color:#a77aff88;box-shadow:0 0 35px #8e4cff22}
      .luck-brand{text-align:center;padding:14px;margin-bottom:12px;border:1px solid #d9ad5b88;border-radius:18px;background:radial-gradient(ellipse,#633ca6aa,transparent 70%)}
      .luck-brand .luck-crown{font-size:27px;color:#ffd978;text-shadow:0 0 15px #ffcb5b}.luck-brand h2{margin:0;font-size:29px;color:#ffe6a2;text-shadow:0 0 18px #b16aff}
      .luck-options{display:grid;grid-template-columns:1fr 1fr;gap:9px}.luck-option{min-width:0;min-height:138px;padding:12px 7px;border:1px solid #c79aff88;border-radius:17px;background:linear-gradient(155deg,#382057,#171326);color:#fff1ce;text-align:center}
      .luck-option.history{border-color:#edbd55;background:linear-gradient(155deg,#58380d,#21180f)}.luck-option .art{display:block;font-size:42px;margin-bottom:5px;filter:drop-shadow(0 0 12px #c27aff)}
      .luck-option.history .art{filter:drop-shadow(0 0 13px #ffc34a)}.luck-option strong,.luck-option small{display:block}.luck-option strong{font-size:13px}.luck-option small{margin-top:5px;color:#d5c8e8;font-size:10px}
      .luck-subhead{text-align:center;margin:16px 0 9px;color:#ffe5a0;font-weight:800}.luck-roll-btn{width:100%;margin-bottom:11px;padding:13px;border:1px solid #f6d17a;border-radius:14px;background:linear-gradient(110deg,#5e36a1,#a14ee0 52%,#e0a83f);color:white;font-weight:900}
      .luck-history-list{display:grid;gap:7px;max-height:31vh;overflow:auto}.luck-history-item{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #ffffff20;border-radius:13px;background:#171824}
      .luck-history-item.win{border-color:#d9b15d;background:linear-gradient(100deg,#3b2a16,#1b1923)}.luck-history-icon{width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:#ffffff0d;font-size:24px}
      .luck-history-item strong,.luck-history-item small{display:block}.luck-history-item strong{font-size:11px;color:#fff0cf}.luck-history-item small{margin-top:4px;color:#aaa7b9;font-size:9px}.luck-history-empty{text-align:center;color:#aaa7b9;font-size:11px;padding:16px}
    `; document.head.appendChild(style);
  }

  function setPage(title, description, body) {
    $("innerTitle").textContent = title;
    $("innerDescription").textContent = description;
    $("innerIcon").textContent = "✦";
    $("innerStatus").textContent = "";
    $("innerDetails").innerHTML = body;
    $("innerDetails").className = "feature-content";
  }
  const giftArtCatalog = [
    {re:/lion|أسد|اسد/,slug:"lion",x:0,y:0},
    {re:/galaxy|كون|مجرة/,slug:"galaxy",x:25,y:0},
    {re:/diamond|ألماس|الماسة/,slug:"diamond",x:50,y:0},
    {re:/crown|تاج/,slug:"crown",x:75,y:0},
    {re:/rose|وردة|زهرة/,slug:"rose",x:100,y:0},
    {re:/coffee|قهوة|كوب/,slug:"coffee",x:0,y:100},
    {re:/heart|قلب/,slug:"heart",x:25,y:100},
    {re:/castle|قلعة|قصر/,slug:"castle",x:50,y:100},
    {re:/car|سيارة|سياره/,slug:"car",x:75,y:100},
    {re:/rocket|صاروخ/,slug:"rocket",x:100,y:100}
  ];
  function giftArtwork(gift = {}) {
    const key = String((gift.id || "") + " " + (gift.title || "")).toLowerCase();
    const item = giftArtCatalog.find(entry => entry.re.test(key)) || {slug:"royal",x:50,y:50};
    const atlas = window.ARAM_GIFT_ATLAS || "";
    if (!document.getElementById("aram-photogift-style")) {
      const style = document.createElement("style");
      style.id = "aram-photogift-style";
      style.textContent = ".gift-photo-art{position:relative;z-index:1;display:block;width:92px;height:92px;background-repeat:no-repeat;background-size:500% 200%;filter:drop-shadow(0 15px 9px #000d) drop-shadow(0 0 10px #e9c77b66);transform:translateZ(22px) rotateY(-7deg) rotateX(4deg);animation:giftFloat 4.2s ease-in-out infinite;transition:transform .35s,filter .35s}.dream-gift-card:hover .gift-photo-art{transform:translateZ(28px) rotateY(0) rotateX(0) scale(1.08);filter:drop-shadow(0 18px 12px #000e) drop-shadow(0 0 17px #f0d28b99)}.gift-object-shell{perspective:420px}.gift-object-shell .gift-object-halo{opacity:.9}.gift-photo-fallback{font-size:42px;filter:drop-shadow(0 8px 10px #000)}";
      document.head.appendChild(style);
    }
    const position = "background-position:" + item.x + "% " + item.y + "%;";
    const art = atlas
      ? '<span class="gift-photo-art gift-photo-' + item.slug + '" style="background-image:url(&quot;' + atlas + '&quot;);' + position + '" aria-hidden="true"></span>'
      : '<span class="gift-photo-fallback" aria-hidden="true">✦</span>';
    return '<span class="gift-object-shell gift-object-' + item.slug + '" role="img" aria-label="' +
      escapeHtml(gift.title || "هدية فاخرة") + '"><span class="gift-object-halo"></span>' +
      '<span class="gift-object-floor"></span>' + art + '</span>';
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
      if (error && error.code !== "23505")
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
    installRoomGiftCelebrationStyles();
    if (window.ARAM_ROYAL_ENTRANCES && window.ARAM_ROYAL_ENTRANCES.unlockAudio) window.ARAM_ROYAL_ENTRANCES.unlockAudio();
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
      '<section class="dream-room-hero"><div class="dream-room-orbit"></div><span class="dream-room-kicker">ARAM DREAM LOUNGE</span><h2>عالمك… مقعدك… لحظتك</h2><p>' + escapeHtml(data.description || "اجتمعوا، تحدثوا، وشاركوا أجمل اللحظات") + '</p><div class="dream-room-live"><i></i> غرفة حية · <b id="roomMemberCount">0</b> أعضاء</div></section><div id="roomGiftCelebration" class="room-gift-celebration" aria-live="polite"></div>' +
      '<section class="dream-seats-panel"><div class="dream-section-head"><div><small>اختر مكانك</small><h3>✧ مقاعد النجوم ✧</h3></div><span>12 مقعداً</span></div><div id="roomSeatGrid" class="dream-seat-grid">جارٍ تجهيز المقاعد…</div>' +
      '<div class="dream-members"><h4>الحاضرون الآن</h4><div id="roomMemberNames" class="room-member-strip"></div></div></section>' +
      '<section class="dream-events-panel" id="roomEventsPanel"><h3>✧ آخر لحظات الغرفة</h3><div id="roomLiveEvents">جارٍ تحميل اللحظات…</div></section>' +
      '<nav class="room-control-dock" aria-label="أدوات الغرفة">' +
      '<button type="button" class="room-control primary-control" data-action="open-gifts" data-room-id="' + escapeHtml(id) + '"><span class="room-control-icon">🎁</span><span>الهدايا</span></button>' +
      '<button type="button" class="room-control luck-control" data-action="open-luck" data-room-id="' + escapeHtml(id) + '"><span class="room-control-icon">🎲</span><span>حظك</span></button>' +
      '<button type="button" class="room-control" data-action="open-music" data-room-id="' + escapeHtml(id) + '"><span class="room-control-icon">♫</span><span>الموسيقى</span></button>' +
      '<button type="button" class="room-control" data-action="scroll-seats"><span class="room-control-icon">♙</span><span>المقاعد</span></button>' +
      '<button type="button" class="room-control leave-control" data-action="room-leave" data-id="' + escapeHtml(id) + '"><span class="room-control-icon">↩</span><span>خروج</span></button></nav>' +
      '<div id="roomGiftSheet" class="room-sheet hidden" role="dialog" aria-modal="true" aria-label="الهدايا"><div class="room-sheet-card">' +
      '<div class="room-sheet-head"><h3>🎁 اختر هديتك</h3><button type="button" class="room-sheet-close" data-action="close-gifts">×</button></div>' +
      '<div id="roomGiftArea" class="room-gift-grid">جارٍ تحضير الهدايا…</div></div></div>' +
      '<div id="roomMusicSheet" class="room-sheet hidden room-music-sheet" role="dialog" aria-modal="true" aria-label="موسيقى الغرفة"><div class="room-sheet-card">' +
      '<div class="room-sheet-head"><h3>♫ موسيقى الغرفة</h3><button type="button" class="room-sheet-close" data-action="close-music">×</button></div>' +
      '<form id="roomMusicForm" class="feature-form"><strong>إضافة موسيقى مرخصة</strong>' +
      '<label>اسم المقطع</label><input name="title" maxlength="120" required />' +
      '<label>الفنان</label><input name="artist" maxlength="120" required />' +
      '<label>رابط ملف صوتي HTTPS</label><input name="media_url" type="url" pattern="https://.+" required placeholder="https://…" />' +
      '<label>مصدر الحقوق</label><select name="source"><option value="user_owned">أملك الحقوق</option><option value="public_domain">ملكية عامة</option><option value="licensed">مرخص</option></select>' +
      '<button class="feature-btn primary" type="submit">إضافة إلى قائمة التشغيل</button></form>' +
      '<h4>قائمة التشغيل</h4><div id="roomMusicList" class="feature-content">جارٍ التحميل…</div>' +
      '<p class="feature-empty">التشغيل متاح محلياً عبر المتصفح؛ المزامنة الصوتية بين الأعضاء تحتاج مزود صوت حي.</p></div></div>' +
      '<div id="roomLuckSheet" class="room-sheet hidden" role="dialog" aria-modal="true" aria-label="حظك"><div class="room-sheet-card luck-sheet-card">' +
      '<div class="room-sheet-head"><h3>🎲 حظك</h3><button type="button" class="room-sheet-close" data-action="close-luck">×</button></div>' +
      '<div class="luck-brand"><div class="luck-crown">♛</div><h2>حظك</h2></div>' +
      '<div class="luck-options"><button type="button" class="luck-option" data-action="luck-roll-open"><span class="art">🎲</span><strong>ارمِ النرد</strong><small>ابدأ جولة حظ جديدة</small></button>' +
      '<button type="button" class="luck-option history" data-action="luck-history-focus"><span class="art">⚡</span><strong>لحظات الحظ</strong><small>الانتصارات والمكافآت</small></button></div>' +
      '<div class="luck-subhead">آخر لحظات الحظ ✦</div><button id="luckRollButton" type="button" class="luck-roll-btn" data-action="lucky-play" data-room-id="' + escapeHtml(id) + '">🎲 ارمِ النرد الآن</button>' +
      '<div id="luckEvents" class="luck-history-list"><div class="luck-history-empty">جارٍ تحميل لحظات الحظ…</div></div>' +
      '</div></div>');
    $("roomMusicForm").addEventListener("submit", addRoomMusic.bind(null,id));
    if (activeRoomChannel) await client.removeChannel(activeRoomChannel);
    activeRoomChannel = client.channel("room-live-" + id)
      .on("postgres_changes", {event:"*",schema:"public",table:"room_members",filter:"room_id=eq." + id}, () => { renderRoomMembers(id); renderRoomGiftTray(id); })
      .on("postgres_changes", {event:"*",schema:"public",table:"room_music_queue",filter:"room_id=eq." + id}, () => renderRoomMusic(id))
      .on("postgres_changes", {event:"INSERT",schema:"public",table:"room_events",filter:"room_id=eq." + id}, async (payload) => {
        const event = payload.new;
        if (event && event.event_type === "royal_entry" && event.actor_id !== user().id && window.ARAM_ROYAL_ENTRANCES) {
          window.ARAM_ROYAL_ENTRANCES.play(event.payload || {});
        }
        if (event && event.event_type === "gift_sent") await showRoomGiftCelebration(event);
        renderRoomEvents(id);
      })
      .subscribe();
    await renderRoomMembers(id);
    await renderRoomMusic(id);
    await renderRoomEvents(id);
    await renderRoomGiftTray(id);
    await publishRoyalEntrance(id);
  }

  async function publishRoyalEntrance(roomId) {
    const client = db(), current = user();
    if (!client || !current) return;
    const [profileResult, levelResult] = await Promise.all([
      client.from("profiles").select("display_name,username,avatar_url,selected_entrance").eq("id", current.id).maybeSingle(),
      client.from("aram_level_progress").select("xp_total").eq("user_id", current.id).maybeSingle()
    ]);
    if (profileResult.error || levelResult.error) {
      console.warn("Royal entrance data unavailable", profileResult.error || levelResult.error);
      return;
    }
    const xp = Number(levelResult.data?.xp_total || 0);
    const thresholds = [0,100,300,650,1100,1800,2800,4200,6000,8500];
    const level = thresholds.reduce((n, threshold, i) => xp >= threshold ? i + 1 : n, 1);
    const entrance = String(profileResult.data?.selected_entrance || "spark");
    const labels = {spark:"دخولية البداية",diamond:"دخولية الألماس",phoenix:"دخولية العنقاء",lion:"دخولية الأسد الملكي",galaxy:"دخولية المجرة",emperor:"دخولية الإمبراطور",secret:"بوابة العرش الخفي"};
    const name = profileResult.data?.display_name || profileResult.data?.username || current.email?.split("@")[0] || "عضو أرام";
    const { error } = await client.from("room_events").insert({
      room_id: roomId, actor_id: current.id, event_type: "royal_entry",
      payload: { user_id: current.id, winner_name: name, avatar_url: profileResult.data?.avatar_url || null, level, entrance_id: entrance, entrance_title: labels[entrance] || labels.spark }
    });
    if (error) {
      console.warn("Royal entrance event was not published:", error.message);
      if (window.ARAM_ROYAL_ENTRANCES) window.ARAM_ROYAL_ENTRANCES.play({winner_name:name,avatar_url:profileResult.data?.avatar_url||null,level,entrance_id:entrance,entrance_title:labels[entrance]||labels.spark});
      return;
    }
    if (window.ARAM_ROYAL_ENTRANCES) window.ARAM_ROYAL_ENTRANCES.play({winner_name:name,avatar_url:profileResult.data?.avatar_url||null,level,entrance_id:entrance,entrance_title:labels[entrance]||labels.spark});
  }

  let roomGiftCelebrationTimer = null;
  function showRoomGiftCelebration(event) {
    if (!event || !event.payload) return;
    const p = event.payload || {};
    let host = $("roomGiftCelebration");
    if (!host) {
      host = document.createElement("div");
      host.id = "roomGiftCelebration";
      host.className = "room-gift-celebration";
      host.setAttribute("aria-live", "polite");
    }
    if (host.parentElement !== document.body) document.body.appendChild(host);

    // Render the celebration immediately. Profile lookups must never delay the visual.
    const senderName = "عضو أرام";
    const recipientName = "صديق";
    const slug = (giftArtCatalog.find(entry => entry.re.test(String((p.gift_id || "") + " " + (p.gift_title || "")))) || {slug:"royal"}).slug;
    host.innerHTML = '<div class="room-gift-celebration-backdrop"></div>' +
      '<div class="room-gift-cinematic-rays"></div><div class="room-gift-particles" aria-hidden="true">✦　✧　✦　✧　✦</div>' +
      '<article class="room-gift-celebration-card gift-scene-' + slug + '">' +
      '<span class="room-gift-celebration-kicker">ARAM ROYAL GIFT</span>' +
      '<div class="room-gift-celebration-art">' + giftArtwork({id:p.gift_id,title:p.gift_title,emoji:p.emoji}) + '</div>' +
      '<h2>' + escapeHtml(p.gift_title || "هدية أرام") + '</h2>' +
      '<p><strong>' + senderName + '</strong><span> أهدى إلى </span><strong>' + recipientName + '</strong></p>' +
      '<span class="room-gift-celebration-spark">✦ ✧ ✦</span></article>';
    host.style.setProperty("position", "fixed", "important");
    host.style.setProperty("inset", "0", "important");
    host.style.setProperty("width", "100vw", "important");
    host.style.setProperty("height", "100dvh", "important");
    host.style.setProperty("z-index", "2147483647", "important");
    host.style.setProperty("display", "grid", "important");
    host.style.setProperty("place-items", "center", "important");
    host.style.setProperty("opacity", "1", "important");
    host.style.setProperty("visibility", "visible", "important");
    host.style.setProperty("pointer-events", "none", "important");
    host.classList.remove("is-visible");
    void host.offsetWidth;
    host.classList.add("is-visible");
    clearTimeout(roomGiftCelebrationTimer);
    roomGiftCelebrationTimer = setTimeout(() => {
      host.classList.remove("is-visible");
      setTimeout(() => { if (!host.classList.contains("is-visible")) host.innerHTML = ""; }, 500);
    }, 6500);

    const ids = [...new Set([event.actor_id, p.recipient_id].filter(Boolean))];
    if (ids.length && db()) db().from("profiles").select("id,display_name,username").in("id", ids)
      .then(result => {
        if (result.error || !host.classList.contains("is-visible")) return;
        const byId = new Map((result.data || []).map(person => [person.id, person]));
        const sender = byId.get(event.actor_id), recipient = byId.get(p.recipient_id);
        const names = host.querySelector(".room-gift-celebration-card p");
        if (names) names.innerHTML = '<strong>' + escapeHtml(sender?.display_name || sender?.username || senderName) +
          '</strong><span> أهدى إلى </span><strong>' + escapeHtml(recipient?.display_name || recipient?.username || recipientName) + '</strong>';
      }).catch(() => {});
  }

  function installRoomGiftCelebrationStyles() {
    if ($("aram-room-gift-celebration-css")) return;
    const style = document.createElement("style");
    style.id = "aram-room-gift-celebration-css";
    style.textContent = `
      .room-gift-celebration{position:fixed!important;inset:0!important;width:100vw;height:100vh;height:100dvh;z-index:2147483647!important;display:grid;place-items:center;pointer-events:none;opacity:0;visibility:hidden;isolation:isolate;overflow:hidden}
      .room-gift-celebration.is-visible{opacity:1;visibility:visible;animation:giftSceneFlash .55s ease-out}
      .room-gift-celebration-backdrop{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 48%,#b985354f 0%,#161019eF 48%,#050508f7 100%);backdrop-filter:blur(5px)}
      .room-gift-cinematic-rays{position:absolute;inset:-40%;background:repeating-conic-gradient(from 0deg at 50% 50%,#f6d98b00 0deg,#f6d98b16 7deg,#f6d98b00 14deg);animation:giftRays 18s linear infinite}
      .room-gift-particles{position:absolute;inset:0;display:grid;place-items:center;color:#ffe4a0;font-size:clamp(25px,7vw,48px);letter-spacing:12px;text-shadow:0 0 22px #ffd36a;opacity:0;animation:giftParticles 3.6s .15s ease-out both}
      .room-gift-celebration-card{position:relative;width:min(90vw,410px);min-height:440px;padding:27px 18px 22px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:1px solid #f1d48c;border-radius:28px;background:radial-gradient(ellipse at 50% 35%,#d8a64b36,transparent 54%),linear-gradient(150deg,#292116,#100e0c 72%);box-shadow:0 0 0 1px #fff2 inset,0 20px 70px #000e,0 0 80px #d7a84d77;transform:translateY(45px) scale(.72);opacity:0}
      .room-gift-celebration.is-visible .room-gift-celebration-card{animation:giftCardEntrance .75s cubic-bezier(.16,1,.3,1) .08s forwards}
      .room-gift-celebration-kicker{color:#f0d28b;font-size:10px;letter-spacing:4px;font-weight:900}
      .room-gift-celebration-art{width:100%;height:230px;display:grid;place-items:center;margin:8px 0;perspective:900px}
      .room-gift-celebration-art .gift-object-shell{width:190px;height:190px;display:grid;place-items:center;transform:scale(1.05)}
      .room-gift-celebration-art .gift-photo-art{width:190px;height:190px;background-size:500% 200%;filter:drop-shadow(0 18px 18px #000e) drop-shadow(0 0 28px #f4c65c);animation:giftHeroFloat 2.4s ease-in-out infinite}
      .room-gift-celebration-art .gift-photo-fallback{font-size:110px;color:#f5d98e;animation:giftHeroFloat 2.4s ease-in-out infinite}
      .room-gift-celebration-card h2{margin:3px 0 12px;color:#ffe7ad;font-size:27px;text-shadow:0 0 24px #e4b95b}
      .room-gift-celebration-card p{margin:0;color:#eee1c8;font-size:14px;line-height:1.9}
      .room-gift-celebration-card p strong{color:#f5d78f}
      .room-gift-celebration-spark{display:block;margin-top:17px;color:#f1d18b;letter-spacing:12px;font-size:18px;animation:roomGiftSpark .8s ease-in-out infinite alternate}
      .room-gift-celebration-art .gift-object-lion .gift-photo-art{animation:giftLionCharge .72s ease-in-out infinite;filter:drop-shadow(0 16px 14px #000e) drop-shadow(0 0 34px #ffc34d)}
      .room-gift-celebration-art .gift-object-galaxy .gift-photo-art{animation:giftGalaxyTurn 4s linear infinite}
      .room-gift-celebration-art .gift-object-diamond .gift-photo-art{animation:giftDiamondFlash 1.25s ease-in-out infinite}
      .room-gift-celebration-art .gift-object-crown .gift-photo-art{animation:giftCrownRise 1.8s ease-in-out infinite}
      .room-gift-celebration-art .gift-object-rose .gift-photo-art,.room-gift-celebration-art .gift-object-heart .gift-photo-art{animation:giftHeartBeat 1s ease-in-out infinite}
      .room-gift-celebration-art .gift-object-car .gift-photo-art,.room-gift-celebration-art .gift-object-rocket .gift-photo-art{animation:giftSpeedRun .8s ease-in-out infinite}
      .room-gift-celebration-art .gift-object-castle .gift-photo-art{animation:giftCastleRise 2.2s ease-in-out infinite}
      .room-gift-celebration-art .gift-object-coffee .gift-photo-art{animation:giftWarmSteam 2s ease-in-out infinite}
      @keyframes giftCardEntrance{0%{opacity:0;transform:translateY(45px) scale(.72)}65%{opacity:1;transform:translateY(-8px) scale(1.035)}100%{opacity:1;transform:translateY(0) scale(1)}}
      @keyframes giftSceneFlash{0%{background:#ffe4a033}100%{background:transparent}}
      @keyframes giftRays{to{transform:rotate(360deg)}}
      @keyframes giftParticles{0%{opacity:0;transform:scale(.35)}18%{opacity:.8}100%{opacity:0;transform:scale(2.1) translateY(-35px)}}
      @keyframes giftHeroFloat{50%{transform:translateY(-17px) rotateY(12deg) scale(1.08)}}
      @keyframes giftLionCharge{0%,100%{transform:translateX(-9px) translateY(3px) rotate(-5deg) scale(1.02)}25%{transform:translateX(9px) translateY(-7px) rotate(4deg) scale(1.13)}50%{transform:translateX(-6px) translateY(2px) rotate(-3deg) scale(1.05)}75%{transform:translateX(7px) translateY(-5px) rotate(3deg) scale(1.12)}}
      @keyframes giftGalaxyTurn{to{transform:rotateY(360deg) rotateZ(8deg)}}
      @keyframes giftDiamondFlash{0%,100%{filter:brightness(1) drop-shadow(0 0 12px #9be8ff)}50%{filter:brightness(1.9) drop-shadow(0 0 42px #c5f4ff)}}
      @keyframes giftCrownRise{50%{transform:translateY(-22px) rotateZ(8deg) scale(1.1)}}
      @keyframes giftHeartBeat{0%,100%{transform:scale(.94)}18%{transform:scale(1.16)}36%{transform:scale(.98)}54%{transform:scale(1.12)}}
      @keyframes giftSpeedRun{0%,100%{transform:translateX(-13px) skewX(-5deg) scale(1)}50%{transform:translateX(15px) skewX(5deg) scale(1.12)}}
      @keyframes giftCastleRise{50%{transform:translateY(-18px) scale(1.08);filter:drop-shadow(0 0 30px #e6c77b)}}
      @keyframes giftWarmSteam{50%{transform:translateY(-13px) rotate(5deg);filter:drop-shadow(0 0 24px #d5a65c)}}
      @keyframes roomGiftSpark{to{opacity:.3;transform:scale(.85)}}
      @media(prefers-reduced-motion:reduce){.room-gift-celebration *{animation:none!important;transition:none!important}}
    `;
    document.head.appendChild(style);
  }

  async function renderRoomEvents(id) {
    const target = $("roomLiveEvents"), luckTarget = $("luckEvents");
    if (!target && !luckTarget) return;
    const {data,error} = await db().from("room_events")
      .select("id,event_type,payload,created_at").eq("room_id",id)
      .in("event_type",["lucky_win","gift_sent","royal_entry"]).order("created_at",{ascending:false}).limit(8);
    if (error) { if(target) target.textContent="تعذر تحميل لحظات الغرفة."; if(luckTarget) luckTarget.textContent="تعذر تحميل لحظات الحظ."; return; }
    const renderedEvents = (data || []).map(event => {
      const p = event.payload || {};
      if (event.event_type === "royal_entry") {
        return '<article class="dream-event royal-entry-event"><div class="event-gift-icon">👑</div><div><strong>' +
          escapeHtml(p.winner_name || "عضو أرام") + ' · ' + escapeHtml(p.entrance_title || "دخولية ملكية") +
          '</strong><small>المستوى LV.' + Number(p.level || 1) + ' · دخل عالم أرام</small></div><span class="event-spark">✦</span></article>';
      }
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
    }).join("");
    if(target) target.innerHTML=renderedEvents || '<p class="feature-empty">ستظهر الهدايا والفوز هنا مباشرة.</p>';
    if(luckTarget) luckTarget.innerHTML=(data||[]).filter(e=>e.event_type==="lucky_win").map(e=>{
      const p=e.payload||{}, won=Boolean(p.is_winner);
      return '<article class="luck-history-item '+(won?"win":"")+'"><span class="luck-history-icon">'+(won?"⚡":"🎲")+'</span><div><strong>'+escapeHtml(p.winner_name||"أحد الأعضاء")+" — "+escapeHtml(p.reward_title||"جولة حظ")+'</strong><small>'+(won?"+"+Number(p.reward_coins||0)+" عملة ذهبية":"لم يحالفه الحظ هذه المرة")+" · "+new Date(e.created_at).toLocaleTimeString()+'</small></div></article>';
    }).join("") || '<div class="luck-history-empty">لم تُسجّل لحظات حظ بعد. ابدأ أول جولة!</div>';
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
    setPage("الهدايا والمحفظة", "أرسل الهدايا للأصدقاء باستخدام رصيدك. كل عملية تُنفّذ وتُراجع داخل قاعدة البيانات.", '<div class="feature-loading">جارٍ تحميل المحفظة والهدايا…</div>');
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
    const walletCard = card("محفظتك", '<strong style="font-size:1.35rem;color:#d8b45a">' +
      balance.toLocaleString() + ' 🪙</strong><p class="feature-empty">50 عملة ترحيبية تُمنح مرة واحدة لكل حساب جديد.</p>');
    const gifts = (giftsResult.data || []).map(g =>
      '<article class="dream-gift-card gift-shop-card"><div class="gift-art"><span class="gift-glow"></span>' +
      giftArtwork(g) + '<span class="gift-ribbon">✦</span></div>' +
      '<strong>' + escapeHtml(g.title) + '</strong><span class="gift-price">' + Number(g.coin_price) + ' 🪙</span>' +
      '<label for="gift-recipient-' + escapeHtml(g.id) + '">إهداء إلى</label>' +
      '<select id="gift-recipient-' + escapeHtml(g.id) + '" class="gift-recipient">' + options + '</select>' +
      button("إرسال الهدية ✨", "gift-send", 'data-id="' + escapeHtml(g.id) + '"' +
      (balance < Number(g.coin_price) || !people.length ? ' disabled' : '')) +
      '<small>' + (balance >= Number(g.coin_price) ? 'جاهزة لتصل إلى صديقك' : 'ينقصك ' +
      (Number(g.coin_price)-balance).toLocaleString() + ' عملة') + '</small></article>'
    ).join("") || '<p class="feature-empty">لا توجد هدايا متاحة حالياً.</p>';
    $("innerDetails").innerHTML = walletCard + '<section class="dream-gift-shop"><div class="dream-section-head"><div><small>كل هدية تحمل حكاية</small><h3>اختر هديتك</h3></div><span>' + (giftsResult.data || []).length + ' هدايا متاحة</span></div><div class="dream-gift-grid">' + gifts + '</div></section>';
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
      // Trigger locally from the successful RPC response. This is independent
      // of Realtime delivery and of a follow-up SELECT/RLS policy.
      const giftInfo = await db().from("gifts_catalog").select("title,emoji").eq("id", giftId).maybeSingle();
      await showRoomGiftCelebration({
        actor_id: user().id,
        payload: {
          transaction_id: data && data.transaction_id,
          recipient_id: recipientId,
          gift_id: giftId,
          gift_title: giftInfo.data?.title || "هدية أرام",
          emoji: giftInfo.data?.emoji || "✦"
        }
      });
      await Promise.all([renderRoomGiftTray(roomId),renderRoomEvents(roomId)]);
      message("وصلت هديتك إلى الغرفة ✨ رصيدك الجديد: " + Number(data.sender_balance).toLocaleString() + " عملة.");
    } else {
      await giftsPage();
      message("تم إرسال الهدية بنجاح! رصيدك الجديد: " + Number(data.sender_balance).toLocaleString() + " عملة.");
    }
  }

  let activeConversationId = null;
  let activeChatChannel = null;
  let activeChatProfiles = new Map();
  let activeChatPeer = null;
  let activeChatDraft = "";

  function chatDisplayName(profile) {
    return profile?.display_name || profile?.username || (profile?.aram_id ? "عضو " + profile.aram_id : "عضو أرام");
  }

  function installChatStyles() {
    if ($("aram-chat-polish-css")) return;
    const style = document.createElement("style");
    style.id = "aram-chat-polish-css";
    style.textContent = `
      #innerDetails .aram-chat-head{display:flex;align-items:center;gap:13px;padding:15px 16px;margin:0 0 16px;border:1px solid #92733c66;border-radius:20px;background:linear-gradient(130deg,#292216,#151412 70%);box-shadow:0 10px 30px #0005}
      #innerDetails .aram-chat-avatar{width:48px;height:48px;flex:0 0 48px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#f1d58f,#8e682c);color:#17120a;font-size:21px;font-weight:900;border:2px solid #f7e2a7;box-shadow:0 0 18px #d8ae5c44}
      #innerDetails .aram-chat-person{min-width:0;flex:1;text-align:right}
      #innerDetails .aram-chat-person strong{display:block;color:#f5dfaa;font-size:16px}
      #innerDetails .aram-chat-person small{display:block;color:#aaa08b;font-size:11px;margin-top:4px;direction:ltr;text-align:right}
      #innerDetails .aram-chat-back{border:1px solid #8c713f;background:#211c13;color:#ecd397;border-radius:12px;padding:10px 12px;font:inherit}
      #innerDetails .aram-chat-composer{position:sticky;bottom:76px;z-index:4;padding:13px;margin:0 0 18px;border:1px solid #665638;border-radius:19px;background:#171719f5;box-shadow:0 10px 28px #0008;backdrop-filter:blur(12px)}
      #innerDetails .aram-chat-composer label{display:block;color:#e7d19a;font-size:13px;margin:0 0 9px}
      #innerDetails .aram-chat-composer textarea{width:100%;min-height:54px;max-height:130px;resize:vertical;border:1px solid #514b3d;border-radius:13px;background:#0e0f12;color:#fff;padding:12px;font:inherit;box-sizing:border-box;outline:none}
      #innerDetails .aram-chat-composer textarea:focus{border-color:#d7b66d;box-shadow:0 0 0 2px #d7b66d22}
      #innerDetails .aram-chat-composer button{width:100%;margin-top:9px;border:0;border-radius:13px;background:linear-gradient(110deg,#ead08c,#bd9142);color:#201708;padding:12px;font:inherit;font-weight:800}
      #innerDetails .aram-chat-stream{display:flex;flex-direction:column;gap:11px;padding:2px 0 24px}
      #innerDetails .aram-chat-bubble{max-width:86%;padding:12px 14px 10px;border:1px solid #38383b;border-radius:18px;background:linear-gradient(145deg,#1b1c20,#141518);box-shadow:0 6px 18px #0003;align-self:flex-start}
      #innerDetails .aram-chat-bubble.mine{align-self:flex-end;border-color:#8e713d88;background:linear-gradient(145deg,#302719,#1d1a15);border-bottom-right-radius:5px}
      #innerDetails .aram-chat-bubble.theirs{border-bottom-left-radius:5px}
      #innerDetails .aram-chat-bubble-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:7px}
      #innerDetails .aram-chat-bubble-top strong{color:#efd79e;font-size:12px;font-weight:800}
      #innerDetails .aram-chat-bubble-top time{color:#8f8c84;font-size:10px;white-space:nowrap;direction:ltr}
      #innerDetails .aram-chat-bubble-body{margin:0;color:#f4f1eb;font-size:15px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere;text-align:right}
      #innerDetails .aram-chat-empty{text-align:center;padding:28px 15px;color:#aaa18e;border:1px dashed #5b503c;border-radius:16px}
      #innerDetails .aram-chat-list-card{border:1px solid #39332a;border-radius:17px;padding:14px;background:#17181b;margin:10px 0}
      #innerDetails .aram-chat-list-card strong{color:#f0d9a1}
      #innerDetails .aram-chat-stream{padding:8px 2px 18px;gap:10px}
      #innerDetails .aram-chat-composer{position:sticky;bottom:76px;display:flex;align-items:center;gap:9px;padding:10px;margin:14px 0 12px;border:1px solid #8d713f88;border-radius:18px;background:rgba(22,22,24,.98);box-shadow:0 10px 28px #0009;z-index:8}
      #innerDetails .aram-chat-composer textarea{flex:1;width:0;min-height:42px;max-height:110px;resize:none;border:1px solid #3e3e42;border-radius:14px;background:#101114;color:#fff;padding:11px 13px;font:inherit;font-size:14px;line-height:1.6;box-sizing:border-box}
      #innerDetails .aram-chat-composer textarea:focus{border-color:#c8a45d;outline:none;box-shadow:0 0 0 2px #d7b66d22}
      #innerDetails .aram-chat-composer button{width:43px;height:43px;min-width:43px;flex:0 0 43px;margin:0;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#f0d58f,#bd9142);color:#211709;font-size:21px;font-weight:900;box-shadow:0 4px 13px #bd914255}
      #innerDetails .aram-chat-composer button:disabled{opacity:.55}
      #innerDetails .aram-chat-composer label{display:none}
      @media(max-width:420px){#innerDetails .aram-chat-composer{bottom:72px;padding:8px}#innerDetails .aram-chat-composer button{width:40px;height:40px;min-width:40px;flex-basis:40px}}
      #innerDetails .aram-chat-head{padding:13px 15px;border-radius:18px;background:linear-gradient(120deg,#211c13,#151518 72%);border-color:#b08a4b66}
      #innerDetails .aram-chat-avatar{width:44px;height:44px;flex-basis:44px;font-size:18px}
      #innerDetails .aram-chat-composer{bottom:82px;padding:12px;border-radius:18px;background:rgba(22,22,24,.97);border-color:#8b704455}
      #innerDetails .aram-chat-composer textarea{min-height:48px;max-height:120px;background:#101114;border-color:#38383c;font-size:14px;line-height:1.65}
      #innerDetails .aram-chat-composer button{min-height:46px;letter-spacing:.1px;box-shadow:0 5px 16px #b78b3b22}
      #innerDetails .aram-chat-composer button:disabled{opacity:.65;filter:saturate(.7)}
      #innerDetails .aram-chat-stream{gap:9px;padding:6px 2px 30px}
      #innerDetails .aram-chat-bubble{max-width:min(82%,420px);padding:10px 13px 9px;border-radius:17px;background:linear-gradient(145deg,#202126,#17181c);border-color:#34353a}
      #innerDetails .aram-chat-bubble.mine{background:linear-gradient(145deg,#30271a,#211b13);border-color:#8c713f88;border-bottom-right-radius:6px}
      #innerDetails .aram-chat-bubble.theirs{border-bottom-left-radius:6px}
      #innerDetails .aram-chat-bubble-top{margin-bottom:5px}
      #innerDetails .aram-chat-bubble-top strong{font-size:11px}
      #innerDetails .aram-chat-bubble-top time{font-size:9px}
      #innerDetails .aram-chat-bubble-body{font-size:14px;line-height:1.75}
      #innerDetails .aram-chat-empty{padding:22px 14px;background:#17181b}
      @media(max-width:420px){#innerDetails .aram-chat-bubble{max-width:88%}#innerDetails .aram-chat-composer{bottom:76px}}
      #innerDetails .aram-inbox-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:4px 0 18px}
      #innerDetails .aram-inbox-toolbar h3{margin:0;color:#f5e5c1;font-size:20px}
      #innerDetails .aram-inbox-toolbar p{margin:5px 0 0;color:#999184;font-size:12px}
      #innerDetails .aram-inbox-toolbar button{border:1px solid #8d713e;border-radius:13px;background:#211b12;color:#f0d69b;padding:10px 12px;font:inherit;font-size:13px}
      #innerDetails .aram-inbox-row{display:flex;align-items:center;gap:12px;padding:14px 12px;margin:0 0 9px;border:1px solid #343438;border-radius:17px;background:linear-gradient(110deg,#1b1c20,#131417);min-height:68px;cursor:pointer}
      #innerDetails .aram-inbox-avatar{width:48px;height:48px;flex:0 0 48px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#e7ce91,#89652e);color:#21190d;font-size:20px;font-weight:900}
      #innerDetails .aram-inbox-copy{flex:1;min-width:0;text-align:right}
      #innerDetails .aram-inbox-copy strong{display:block;color:#f3dfb1;font-size:15px}
      #innerDetails .aram-inbox-copy p{margin:5px 0 0;color:#a9a49a;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #innerDetails .aram-inbox-row time{color:#8d897f;font-size:10px;white-space:nowrap}
      #innerDetails .aram-inbox-chevron{font-size:25px;color:#bda16a}
      #innerDetails .aram-inbox-row button{border:1px solid #8e713e;background:#282116;color:#efd79e;border-radius:11px;padding:8px 10px;font:inherit;font-size:12px}
      #innerDetails .aram-inbox-empty{text-align:center;padding:34px 18px;margin-top:15px;border:1px dashed #5b503c;border-radius:19px;color:#b7ae9c;background:#171719}
      #innerDetails .aram-inbox-empty-icon{font-size:35px;color:#e4c783}
      #innerDetails .aram-inbox-empty h3{color:#f2dfb0}
      #innerDetails .aram-chat-list-card small{display:block;color:#9f9a8d;margin-top:5px}
      @media(max-width:420px){#innerDetails .aram-chat-bubble{max-width:92%}#innerDetails .aram-chat-composer{bottom:70px}}
      /* ARAM CHAT — composer anchored to the bottom of the chat viewport */
      #innerDetails:has(.aram-chat-composer){padding-bottom:calc(145px + env(safe-area-inset-bottom))}
      #innerDetails .aram-chat-composer{
        position:fixed;left:16px;right:16px;bottom:calc(72px + env(safe-area-inset-bottom));
        width:min(728px,calc(100% - 32px));margin:0 auto;padding:8px 10px;
        display:flex;align-items:center;gap:8px;border-radius:16px;
        background:rgba(20,21,24,.98);border:1px solid #9b7a4266;
        box-shadow:0 8px 26px #000b;z-index:20;
      }
      #innerDetails .aram-chat-composer textarea{
        flex:1;width:0;min-height:40px;height:42px;max-height:96px;resize:none;
        padding:9px 12px;border-radius:12px;font-size:14px;line-height:1.55;
      }
      #innerDetails .aram-chat-composer button{
        width:36px;height:36px;min-width:36px;flex:0 0 36px;min-height:36px;
        border-radius:50%;font-size:17px;box-shadow:0 3px 10px #bd914233;
      }
      #innerDetails .aram-chat-stream{padding-bottom:18px}
      @media(max-width:420px){
        #innerDetails:has(.aram-chat-composer){padding-bottom:calc(138px + env(safe-area-inset-bottom))}
        #innerDetails .aram-chat-composer{left:12px;right:12px;width:calc(100% - 24px);bottom:calc(68px + env(safe-area-inset-bottom));padding:7px 9px}
        #innerDetails .aram-chat-composer textarea{min-height:39px;height:40px}
        #innerDetails .aram-chat-composer button{width:35px;height:35px;min-width:35px;flex-basis:35px}
      }
    `;
    document.head.appendChild(style);
  }

  async function chatsPage() {
    installChatStyles();
    activeConversationId = null;
    activeChatProfiles = new Map();
    activeChatPeer = null;
    activeChatDraft = "";
    if (activeChatChannel) { await db().removeChannel(activeChatChannel); activeChatChannel = null; }
    setPage("المحادثات", "رسائلك الخاصة", '<div class="feature-loading">جارٍ تحميل محادثاتك…</div>');
    const client = db(), current = user();
    const {data: memberships,error} = await client.from("conversation_members").select("conversation_id,joined_at").eq("user_id",current.id).order("joined_at",{ascending:false});
    if(error) return message("تعذر تحميل المحادثات: "+error.message,true);
    const ids=[...new Set((memberships||[]).map(x=>x.conversation_id))];
    if(!ids.length) { $("innerDetails").innerHTML='<section class="aram-inbox-empty"><div class="aram-inbox-empty-icon">✉</div><h3>رسائلك تبدأ هنا</h3><p>ابدأ محادثة مع أحد أعضاء أرام شات.</p>'+button("رسالة جديدة","chat-new")+'</section>'; return; }
    const [convResult,peerResult,msgResult] = await Promise.all([client.from("conversations").select("id,created_at").in("id",ids).order("created_at",{ascending:false}),client.from("conversation_members").select("conversation_id,user_id").in("conversation_id",ids).neq("user_id",current.id),client.from("messages").select("conversation_id,sender_id,content,created_at").in("conversation_id",ids).order("created_at",{ascending:false})]);
    if(convResult.error) return message("تعذر تحميل المحادثات: "+convResult.error.message,true);
    if(peerResult.error) return message("تعذر تحميل أطراف المحادثات: "+peerResult.error.message,true);
    if(msgResult.error) return message("تعذر تحميل آخر الرسائل: "+msgResult.error.message,true);
    const peers=peerResult.data||[]; const profileIds=[...new Set(peers.map(x=>x.user_id).filter(Boolean))];
    const {data:profiles,error:profileError}=profileIds.length ? await client.from("profiles").select("id,username,display_name,aram_id,avatar_url").in("id",profileIds) : {data:[],error:null};
    if(profileError) return message("تعذر تحميل أسماء الأعضاء: "+profileError.message,true);
    const profileById=new Map((profiles||[]).map(p=>[p.id,p])); const peerByConversation=new Map(peers.map(m=>[m.conversation_id,profileById.get(m.user_id)]));
    const lastByConversation=new Map(); for(const msg of (msgResult.data||[])) if(!lastByConversation.has(msg.conversation_id)) lastByConversation.set(msg.conversation_id,msg);
    const rows=(convResult.data||[]).filter(c=>peerByConversation.get(c.id)).map(c=>{ const peer=peerByConversation.get(c.id),last=lastByConversation.get(c.id),name=chatDisplayName(peer),avatar=(name||"أ").trim().slice(0,1),preview=last?((last.sender_id===current.id?"أنت: ":"")+String(last.content||"رسالة").slice(0,68)):"ابدأ الحديث برسالتك الأولى",stamp=last?new Date(last.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):""; return '<article class="aram-inbox-row" data-action="chat-open" data-id="'+escapeHtml(c.id)+'"><div class="aram-inbox-avatar">'+escapeHtml(avatar)+'</div><div class="aram-inbox-copy"><strong>'+escapeHtml(name)+'</strong><p>'+escapeHtml(preview)+'</p></div><time>'+escapeHtml(stamp)+'</time><span class="aram-inbox-chevron">‹</span></article>'; }).join("");
    $("innerDetails").innerHTML='<div class="aram-inbox-toolbar"><div><h3>المحادثات</h3><p>تابع أحاديثك مع أصدقائك</p></div>'+button("＋ رسالة جديدة","chat-new")+'</div>'+(rows||'<div class="aram-inbox-empty"><p>لا توجد محادثات بعد.</p></div>');
  }

  async function renderChatContacts() {
    const current=user(),client=db(); $("innerDetails").innerHTML='<div class="feature-loading">جارٍ تحميل الأعضاء…</div>';
    const {data:people,error}=await client.from("profiles").select("id,username,display_name,aram_id,avatar_url").neq("id",current.id).order("display_name").limit(100);
    if(error) return message("تعذر تحميل قائمة الأعضاء: "+error.message,true);
    const rows=(people||[]).filter(p=>p.id!==current.id).map(p=>{const name=chatDisplayName(p),avatar=(name||"أ").trim().slice(0,1);return '<article class="aram-inbox-row"><div class="aram-inbox-avatar">'+escapeHtml(avatar)+'</div><div class="aram-inbox-copy"><strong>'+escapeHtml(name)+'</strong><p>'+escapeHtml(p.aram_id?"ARAM ID: "+p.aram_id:"عضو أرام")+'</p></div>'+button("مراسلة","chat-start",'data-user-id="'+escapeHtml(p.id)+'"')+'</article>';}).join("");
    $("innerDetails").innerHTML='<div class="aram-inbox-toolbar"><div><h3>رسالة جديدة</h3><p>اختر الشخص الذي تريد مراسلته</p></div>'+button("رجوع","chat-back")+'</div>'+(rows||'<div class="aram-inbox-empty">لا يوجد أعضاء آخرون حالياً.</div>');
  }
  let startingPeerId = null;
  async function startConversation(peerId) {
    const client = db(), current = user();
    if (!client || !current || !peerId || peerId === current.id || startingPeerId === peerId) return;
    startingPeerId = peerId;
    try {
      const mine = await client.from("conversation_members").select("conversation_id").eq("user_id", current.id);
      if (mine.error) throw mine.error;
      const ids = (mine.data || []).map(x => x.conversation_id);
      if (ids.length) {
        const shared = await client.from("conversation_members").select("conversation_id")
          .eq("user_id", peerId).in("conversation_id", ids).limit(1).maybeSingle();
        if (shared.error) throw shared.error;
        if (shared.data?.conversation_id) { await openConversation(shared.data.conversation_id); return; }
      }
      const id = crypto.randomUUID();
      const created = await client.from("conversations").insert({id, created_by: current.id});
      if (created.error) throw created.error;
      const members = await client.from("conversation_members").insert([
        {conversation_id:id,user_id:current.id},{conversation_id:id,user_id:peerId}
      ]);
      if (members.error) throw members.error;
      await openConversation(id);
    } catch (error) {
      message("تعذر بدء المحادثة: " + error.message, true);
    } finally { startingPeerId = null; }
  }

  async function openConversation(id) {
    const client = db(), current = user();
    const allowed = await client.from("conversation_members").select("conversation_id")
      .eq("conversation_id", id).eq("user_id", current.id).maybeSingle();
    if (allowed.error || !allowed.data) return message("هذه المحادثة ليست ضمن عضويتك.", true);
    const {data: members, error: membersError} = await client.from("conversation_members")
      .select("user_id").eq("conversation_id", id);
    if (membersError) return message("تعذر تحميل أعضاء المحادثة: " + membersError.message, true);
    const memberIds = [...new Set([current.id, ...(members || []).map(m => m.user_id)])];
    const {data: profiles, error: profileError} = await client.from("profiles")
      .select("id,username,display_name,aram_id,avatar_url").in("id", memberIds);
    if (profileError) return message("تعذر تحميل أسماء المحادثة: " + profileError.message, true);
    activeChatProfiles = new Map((profiles || []).map(p => [p.id,p]));
    activeChatPeer = (members || []).map(m => activeChatProfiles.get(m.user_id)).find(p => p && p.id !== current.id) || null;
    activeChatDraft = "";
    activeConversationId = id;
    if (activeChatChannel) await client.removeChannel(activeChatChannel);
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
    const senderIds = [...new Set((data || []).map(m => m.sender_id).filter(Boolean))];
    const missing = senderIds.filter(id => !activeChatProfiles.has(id));
    if (missing.length) {
      const lookup = await db().from("profiles").select("id,username,display_name,aram_id,avatar_url").in("id",missing);
      if (!lookup.error) (lookup.data || []).forEach(p => activeChatProfiles.set(p.id,p));
    }
    const current = user();
    const peerName = chatDisplayName(activeChatPeer);
    const head = '<header class="aram-chat-head"><div class="aram-chat-avatar">✦</div><div class="aram-chat-person"><strong>' +
      escapeHtml(peerName) + '</strong><small>' + escapeHtml(activeChatPeer?.aram_id ? "ARAM ID: " + activeChatPeer.aram_id : "محادثة خاصة") +
      '</small></div>' + button("رجوع", "chat-back", 'class="aram-chat-back"') + '</header>';
    const items = (data || []).map(m => {
      const mine = m.sender_id === current.id;
      const sender = activeChatProfiles.get(m.sender_id);
      const name = mine ? chatDisplayName(activeChatProfiles.get(current.id)) : chatDisplayName(sender || activeChatPeer);
      const date = new Date(m.created_at);
      const time = date.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
      return '<article class="aram-chat-bubble ' + (mine ? "mine" : "theirs") + '">' +
        '<div class="aram-chat-bubble-top"><strong>' + escapeHtml(name) + '</strong><time>' + escapeHtml(time) + '</time></div>' +
        '<p class="aram-chat-bubble-body">' + escapeHtml(m.content || "") + '</p></article>';
    }).join("") || '<div class="aram-chat-empty">ابدأ الحديث برسالتك الأولى ✨</div>';
    const liveDraft = $("messageForm")?.querySelector("textarea[name=content]")?.value;
    if (typeof liveDraft === "string") activeChatDraft = liveDraft;
    $("innerDetails").innerHTML = head +
      '<section class="aram-chat-stream">' + items + '</section>' +
      '<form id="messageForm" class="aram-chat-composer"><textarea name="content" rows="1" maxlength="4000" required placeholder="اكتب رسالتك هنا…">' +
      escapeHtml(activeChatDraft) + '</textarea><button type="submit" aria-label="إرسال الرسالة" title="إرسال">➤</button></form>';
    const chatField = $("messageForm").querySelector("textarea[name=content]");
    chatField.addEventListener("input", () => { activeChatDraft = chatField.value; });
    $("messageForm").addEventListener("submit", sendMessage);
  }

  let sendingChatMessage = false;
  async function sendMessage(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const field = form.querySelector('textarea[name="content"]');
    const submit = form.querySelector('button[type="submit"]');
    const content = String(field?.value || "").trim();
    if (!content || !activeConversationId || sendingChatMessage) return;
    sendingChatMessage = true;
    if (submit) { submit.disabled = true; submit.textContent = "جارٍ الإرسال…"; }
    const {error} = await db().from("messages").insert({
      conversation_id:activeConversationId,sender_id:user().id,content:content.slice(0,4000)
    });
    if (error) {
      sendingChatMessage = false;
      if (submit) { submit.disabled = false; submit.textContent = "إرسال الرسالة"; }
      return message("تعذر إرسال الرسالة: " + error.message, true);
    }
    // Clear only after the database confirms success; refreshMessages then rebuilds an empty composer.
    activeChatDraft = "";
    form.reset();
    if (field) field.value = "";
    const mountedField = $("messageForm")?.querySelector("textarea[name=content]");
    if (mountedField) mountedField.value = "";
    await refreshMessages();
    sendingChatMessage = false;
  }

  async function gamesPage() {
    installArcadeStyles();
    setPage("ألعاب أرام", "تحديات مهارية وألعاب قصيرة بهوية أرام — العب واربح عملات من الإجابات الصحيحة.", '<div class="feature-loading">جارٍ تجهيز ساحة الألعاب…</div>');
    const {data,error}=await db().from("wallet_balances").select("balance").eq("user_id",user().id).maybeSingle();
    if(error) return message("تعذر تحميل رصيد العملات: "+error.message,true);
    const balance=Number(data?.balance||0);
    $("innerDetails").innerHTML=
      '<section class="arcade-hero"><span class="arcade-eyebrow">ARAM ARCADE · SKILL ZONE</span><div class="arcade-hero-main"><div><h2>العب بذكاء.<br><em>اربح بمهارتك.</em></h2><p>تحديات يومية بلا رسوم دخول — المكافآت على الإجابات الصحيحة.</p></div><div class="arcade-orb">✦</div></div><div class="arcade-stats"><div><small>رصيدك الحالي</small><b>'+balance.toLocaleString()+' 🪙</b></div><div><small>مكافأة الإجابة الصحيحة</small><b>+3 عملات</b></div><div><small>الحد اليومي</small><b>5 مكافآت</b></div></div></section>'+
      '<section class="arcade-feature-game"><div class="arcade-game-icon">🧠</div><div class="arcade-game-info"><span>لعبة المكافآت اليومية</span><h3>تحدي الذكاء</h3><p>أسئلة معلومات وحساب سريعة. أجب بشكل صحيح لتحصل على عملات.</p><div class="arcade-tags"><i>بدون رسوم</i><i>3 عملات للإجابة الصحيحة</i></div></div><button class="arcade-play-btn" data-action="quiz-start">ابدأ اللعب <b>↗</b></button></section>'+
      '<div class="arcade-section-title"><div><small>MORE ARAM GAMES</small><h3>استراحة الأبطال</h3></div><span>ألعاب مهارة وسرعة</span></div>'+
      '<section class="arcade-mini-grid">'+
       '<button class="arcade-mini-card memory-card" data-action="memory-start"><span class="arcade-mini-art">💎</span><b>ذاكرة البلّورات</b><small>طابق الأزواج بأقل عدد حركات</small><i>ابدأ التحدي ←</i></button>'+
       '<button class="arcade-mini-card reflex-card" data-action="reflex-start"><span class="arcade-mini-art">⚡</span><b>سرعة البرق</b><small>اختبر سرعة رد فعلك</small><i>ابدأ التحدي ←</i></button>'+
      '</section>'+
      '<div id="arcade-stage" class="arcade-stage"><div class="arcade-stage-empty"><span>✧</span><b>ساحة اللعب جاهزة</b><small>اختر لعبة من الأعلى وابدأ مغامرتك</small></div></div>'+
      '<p class="arcade-fair-play">مكافآت العملات افتراضية داخل التطبيق، وتُضاف من الخادم بعد التحقق من النتيجة. لا يوجد شراء أو رهان للدخول في تحدي الذكاء.</p>';
  }

  function installArcadeStyles(){
    if($("aram-arcade-css"))return;
    const st=document.createElement("style");st.id="aram-arcade-css";
    st.textContent=`
      .arcade-hero{position:relative;overflow:hidden;padding:19px;border:1px solid #a78be65c;border-radius:25px;background:radial-gradient(ellipse at 82% 12%,#8e65dd55,transparent 38%),radial-gradient(ellipse at 12% 95%,#3cb7bd24,transparent 42%),linear-gradient(135deg,#211c3c,#15182b 62%,#101522);box-shadow:inset 0 1px #ffffff25,0 17px 32px #0007}
      .arcade-eyebrow{font-size:9px;letter-spacing:2.5px;color:#d8c2ff}.arcade-hero-main{display:flex;align-items:center;justify-content:space-between;gap:8px}.arcade-hero h2{margin:14px 0 7px;color:#fff0d0;font-size:25px;line-height:1.35}.arcade-hero h2 em{font-style:normal;color:#c5a6ff}.arcade-hero p{max-width:230px;margin:0;color:#bcb7ca;font-size:11px;line-height:1.8}.arcade-orb{width:86px;height:86px;flex:0 0 86px;display:grid;place-items:center;border:1px solid #e7cb8b77;border-radius:27px 27px 34px 34px;background:radial-gradient(circle at 35% 25%,#fff6d2,#c7a45d 24%,#6e4c9e 58%,#292144 80%);color:#fff5c9;font-size:38px;text-shadow:0 0 20px #fff;box-shadow:inset 0 3px 8px #fff9,0 8px 0 #17152a,0 15px 25px #0008;transform:rotate(8deg)}
      .arcade-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:17px}.arcade-stats div{min-width:0;padding:10px 8px;border:1px solid #ffffff16;border-radius:13px;background:#ffffff0b}.arcade-stats small,.arcade-stats b{display:block}.arcade-stats small{color:#aaa5bb;font-size:8px}.arcade-stats b{margin-top:6px;color:#f4dda3;font-size:11px}
      .arcade-feature-game{display:grid;grid-template-columns:58px 1fr;gap:12px;align-items:center;margin-top:14px;padding:15px;border:1px solid #e3c27a55;border-radius:21px;background:linear-gradient(145deg,#332b49,#1d2033 65%,#191a2b);box-shadow:inset 0 1px #ffffff20,0 9px 0 #131526,0 15px 22px #0006}
      .arcade-game-icon{width:56px;height:56px;display:grid;place-items:center;border-radius:18px;background:linear-gradient(145deg,#f2d994,#a77842 60%,#563d42);font-size:29px;box-shadow:inset 0 3px 5px #fff9,0 6px 0 #523d36,0 10px 15px #0006}
      .arcade-game-info{min-width:0}.arcade-game-info>span{color:#d7b978;font-size:9px}.arcade-game-info h3{margin:4px 0;color:#fff0d0;font-size:16px}.arcade-game-info p{margin:0;color:#bcb5c9;font-size:10px;line-height:1.7}.arcade-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.arcade-tags i{padding:4px 7px;border-radius:20px;background:#ffffff0c;color:#d9c9ef;font-size:8px;font-style:normal}
      .arcade-play-btn{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border:1px solid #ffe7a0;border-radius:13px;background:linear-gradient(110deg,#f3d994,#bd8b47 65%,#8e633d);color:#261b11;font-weight:900;box-shadow:inset 0 2px 4px #fff9,0 5px 0 #674829,0 8px 13px #0005}.arcade-play-btn:active{transform:translateY(3px);box-shadow:inset 0 2px 4px #fff7,0 2px 0 #674829}
      .arcade-section-title{display:flex;align-items:end;justify-content:space-between;margin:24px 2px 12px}.arcade-section-title small{color:#ad91e3;font-size:8px;letter-spacing:2px}.arcade-section-title h3{margin:4px 0 0;color:#f3e8ff;font-size:15px}.arcade-section-title>span{color:#a7a2b5;font-size:9px}
      .arcade-mini-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.arcade-mini-card{min-width:0;display:flex;flex-direction:column;align-items:flex-start;text-align:right;padding:13px;border:1px solid #ffffff1d;border-radius:19px;background:linear-gradient(150deg,#262944,#191d31);color:#eee8ff;box-shadow:inset 0 1px #ffffff20,0 7px 0 #111528,0 12px 17px #0005}.arcade-mini-card:active{transform:translateY(4px)}.arcade-mini-art{width:48px;height:48px;display:grid;place-items:center;margin-bottom:10px;border-radius:15px;background:linear-gradient(145deg,#9b83d8,#44356f 65%,#24203d);font-size:25px;box-shadow:inset 0 2px 4px #fff7,0 5px 0 #1b1935}.reflex-card .arcade-mini-art{background:linear-gradient(145deg,#7be0e7,#3874a5 65%,#203653)}.arcade-mini-card b{font-size:12px}.arcade-mini-card small{min-height:30px;margin-top:5px;color:#aaa7b9;font-size:9px;line-height:1.6}.arcade-mini-card i{margin-top:10px;color:#e9cc8d;font-size:9px;font-style:normal}
      .arcade-stage{margin-top:15px}.arcade-stage-empty{display:grid;justify-items:center;gap:7px;padding:25px 12px;border:1px dashed #a98bdb55;border-radius:18px;background:#ffffff06;color:#eee6fa}.arcade-stage-empty span{color:#e9cc8d;font-size:25px}.arcade-stage-empty small{color:#aaa4b6;font-size:10px}
      .arcade-quiz-card,.arcade-memory-board,.arcade-reflex-board{padding:16px;border:1px solid #b99be35c;border-radius:21px;background:radial-gradient(ellipse at 50% 0%,#7652a52a,transparent 60%),linear-gradient(145deg,#222039,#151a2a);box-shadow:inset 0 1px #ffffff18,0 13px 24px #0005}
      .arcade-quiz-card h3{margin:8px 0 15px;color:#fff0d0;font-size:17px;line-height:1.7}.arcade-quiz-kicker{color:#c5a6ff;font-size:9px;letter-spacing:1.5px}.arcade-answer-list{display:grid;gap:9px}.arcade-answer{padding:12px;border:1px solid #ffffff20;border-radius:13px;background:linear-gradient(120deg,#302c4a,#20243a);color:#f1eaff;text-align:right;box-shadow:inset 0 1px #ffffff17,0 4px 0 #111426}.arcade-answer:active{transform:translateY(3px)}.arcade-answer:disabled{opacity:.55}.arcade-result{margin-top:12px;padding:12px;border-radius:13px;background:#ffffff0b;color:#f5e7c6;font-size:12px;line-height:1.8}.arcade-result.good{border:1px solid #70d5a477;color:#a8f0c9}.arcade-result.bad{border:1px solid #e59b8a66;color:#ffc2b2}
      .arcade-memory-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:13px}.arcade-memory-tile{aspect-ratio:1;border:1px solid #b99be355;border-radius:13px;background:linear-gradient(145deg,#55427f,#27213f);color:#fff;font-size:24px;box-shadow:inset 0 2px 4px #ffffff38,0 5px 0 #171329}.arcade-memory-tile.open{background:linear-gradient(145deg,#f1d99a,#a47bce);color:#231b36}.arcade-memory-tile:disabled{opacity:.8}
      .arcade-reflex-pad{width:100%;min-height:145px;margin-top:13px;border:1px solid #a98bdb77;border-radius:18px;background:linear-gradient(145deg,#352d54,#1c2035);color:#f4e8ff;font-size:17px;font-weight:800}.arcade-reflex-pad.ready{background:linear-gradient(145deg,#2b9d83,#155c61);border-color:#a0ffe0}.arcade-reflex-pad.early{background:linear-gradient(145deg,#9b4b5d,#4a203c)}
      .arcade-fair-play{margin:14px 2px;color:#9995a7;font-size:9px;line-height:1.8}
      @media(max-width:360px){.arcade-hero{padding:15px}.arcade-orb{width:68px;height:68px;flex-basis:68px}.arcade-stats b{font-size:9px}.arcade-mini-card{padding:10px}}
    `;
    document.head.appendChild(st);
  }

  async function startCoinQuiz(){
    const stage=$("arcade-stage");
    if(!stage)return;
    stage.innerHTML='<div class="feature-loading">يتم اختيار سؤال جديد…</div>';
    const {data,error}=await db().rpc("start_coin_quiz");
    if(error){stage.textContent="تعذر بدء التحدي: "+error.message;return;}
    stage.innerHTML='<section class="arcade-quiz-card"><span class="arcade-quiz-kicker">ARAM DAILY CHALLENGE</span><h3>'+escapeHtml(data.question)+'</h3><div class="arcade-answer-list">'+(data.options||[]).map((o,i)=>'<button class="arcade-answer" data-action="quiz-answer" data-session="'+escapeHtml(data.session_id)+'" data-answer="'+escapeHtml(o)+'"><b>'+String.fromCharCode(65+i)+'.</b> '+escapeHtml(o)+'</button>').join('')+'</div><div id="arcade-quiz-result"></div><small style="display:block;margin-top:12px;color:#aaa5b8">لديك 5 دقائق للإجابة. المكافأة 3 عملات عند الإجابة الصحيحة.</small></section>';
  }

  async function submitCoinQuiz(el){
    const stage=$("arcade-quiz-result");if(!stage||el.disabled)return;
    const buttons=document.querySelectorAll(".arcade-answer");buttons.forEach(b=>b.disabled=true);
    stage.textContent="جارٍ التحقق من إجابتك…";
    const {data,error}=await db().rpc("submit_coin_quiz",{p_session_id:el.dataset.session,p_answer:el.dataset.answer});
    if(error){buttons.forEach(b=>b.disabled=false);stage.textContent="تعذر التحقق: "+error.message;return;}
    const good=Boolean(data.correct),reward=Number(data.reward_coins||0);
    stage.className="arcade-result "+(good?"good":"bad");
    stage.textContent=good?(reward>0?"إجابة صحيحة! ربحت "+reward+" عملات. رصيدك الآن "+Number(data.balance).toLocaleString()+" 🪙":"إجابة صحيحة، لكنك وصلت إلى حد مكافآت اليوم."):"ليست الإجابة الصحيحة. الإجابة: "+data.correct_answer+". جرّب سؤالاً جديداً.";
    const bal=document.querySelector(".arcade-stats div b");if(bal)bal.textContent=Number(data.balance).toLocaleString()+" 🪙";
    stage.insertAdjacentHTML("afterend",'<button type="button" class="arcade-play-btn" style="width:100%;margin-top:12px" data-action="quiz-start">سؤال جديد ↗</button>');
  }

  let memoryState=null, reflexTimer=null, reflexStart=0;
  function startMemoryGame(){
    const icons=["💎","🌙","⭐","🪐","🔮","👑"];
    const deck=[...icons,...icons].sort(()=>Math.random()-.5);
    memoryState={deck,open:[],matched:[],moves:0,locked:false};
    const stage=$("arcade-stage");
    stage.innerHTML='<section class="arcade-memory-board"><span class="arcade-quiz-kicker">MEMORY OF STARS</span><h3>ذاكرة البلّورات</h3><p style="color:#aaa;font-size:10px">اكشف البطاقات وطابق الأزواج الستة.</p><b id="memory-moves">الحركات: 0</b><div class="arcade-memory-grid">'+deck.map((_,i)=>'<button class="arcade-memory-tile" data-action="memory-tile" data-index="'+i+'">✦</button>').join('')+'</div><div id="memory-result" class="arcade-result">ابحث عن 6 أزواج متطابقة.</div></section>';
  }
  function flipMemoryTile(el){
    const s=memoryState;if(!s||s.locked)return;
    const i=Number(el.dataset.index);if(s.open.includes(i)||s.matched.includes(i))return;
    s.open.push(i);el.textContent=s.deck[i];el.classList.add("open");
    if(s.open.length===2){s.moves++;$("memory-moves").textContent="الحركات: "+s.moves;
      const [a,b]=s.open;
      if(s.deck[a]===s.deck[b]){s.matched.push(a,b);s.open=[];if(s.matched.length===s.deck.length)$("memory-result").textContent="أحسنت! أكملت ذاكرة النجوم في "+s.moves+" حركة.";}
      else{s.locked=true;setTimeout(()=>{[a,b].forEach(n=>{const x=document.querySelector('[data-action="memory-tile"][data-index="'+n+'"]');if(x){x.textContent="✦";x.classList.remove("open");}});s.open=[];s.locked=false;},750);}
    }
  }
  function startReflexGame(){
    const stage=$("arcade-stage");stage.innerHTML='<section class="arcade-reflex-board"><span class="arcade-quiz-kicker">LIGHTNING REFLEX</span><h3>سرعة البرق</h3><p style="color:#aaa;font-size:10px">اضغط عندما يتحول اللون إلى الأخضر. لا تضغط مبكراً!</p><button id="reflex-pad" class="arcade-reflex-pad" data-action="reflex-hit">اضغط لبدء الاستعداد</button><div id="reflex-result" class="arcade-result">اختبر سرعة رد فعلك.</div></section>';
    const pad=$("reflex-pad");pad.dataset.state="idle";
  }
  function reflexHit(){
    const pad=$("reflex-pad"),result=$("reflex-result");if(!pad||!result)return;
    if(pad.dataset.state==="idle"){pad.dataset.state="waiting";pad.textContent="انتظر الإشارة…";pad.classList.remove("ready","early");reflexTimer=setTimeout(()=>{if(!document.body.contains(pad))return;reflexStart=performance.now();pad.dataset.state="ready";pad.classList.add("ready");pad.textContent="اضغط الآن!";},1200+Math.random()*2600);return;}
    if(pad.dataset.state==="waiting"){clearTimeout(reflexTimer);pad.dataset.state="idle";pad.classList.add("early");pad.textContent="بدأت مبكراً — حاول مجدداً";result.textContent="انتظر حتى تظهر الإشارة الخضراء.";return;}
    if(pad.dataset.state==="ready"){const ms=Math.round(performance.now()-reflexStart);pad.dataset.state="idle";pad.classList.remove("ready");pad.textContent="جولة جديدة";result.textContent="زمن استجابتك: "+ms+" مللي ثانية. "+(ms<250?"رد فعل سريع جداً!":ms<400?"أداء جيد!":"تدرّب وحاول تحطيم رقمك.");}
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
    if (document.getElementById("roomLiveEvents") || document.getElementById("luckEvents")) await renderRoomEvents(roomId);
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
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const { action, id } = el.dataset;
    if (action.startsWith("story-")) storyAction(action, id);
    if (action === "gift-send") sendGift(id, el);
    if (action === "room-gift-send") sendGift(id, el, el.dataset.roomId);
    if (action === "open-gifts") { $("roomGiftSheet")?.classList.remove("hidden"); renderRoomGiftTray(el.dataset.roomId); }
    if (action === "open-luck") { installLuckStyles(); $("roomLuckSheet")?.classList.remove("hidden"); renderRoomEvents(el.dataset.roomId); }
    if (action === "close-luck") $("roomLuckSheet")?.classList.add("hidden");
    if (action === "luck-roll-open") $("luckRollButton")?.click();
    if (action === "luck-history-focus") $("luckEvents")?.scrollIntoView({behavior:"smooth",block:"center"});
    if (action === "close-gifts") $("roomGiftSheet")?.classList.add("hidden");
    if (action === "open-music") { $("roomMusicSheet")?.classList.remove("hidden"); renderRoomMusic(el.dataset.roomId); }
    if (action === "close-music") $("roomMusicSheet")?.classList.add("hidden");
    if (action === "scroll-seats") $("roomSeatGrid")?.scrollIntoView({behavior:"smooth",block:"center"});
    if (action === "seat-claim") setRoomSeat(el.dataset.roomId, Number(el.dataset.seat));
    if (action === "seat-release") setRoomSeat(el.dataset.roomId, null);
    if (action === "quiz-start") startCoinQuiz();
    if (action === "quiz-answer") submitCoinQuiz(el);
    if (action === "memory-start") startMemoryGame();
    if (action === "memory-tile") flipMemoryTile(el);
    if (action === "reflex-start") startReflexGame();
    if (action === "reflex-hit") reflexHit();
    if (action === "lucky-play") playLuckyDraw(el.dataset.roomId, el);
    if (action === "room-join") joinRoom(id);
    if (action === "room-leave") leaveRoom(id);
    if (action === "chat-start") startConversation(el.dataset.userId);
    if (action === "chat-new") renderChatContacts();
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
