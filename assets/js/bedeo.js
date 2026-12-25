/* BEDEO: gönderilerdeki tüm videoları dikey reels akışında gösterir. */
(() => {
  const view = document.getElementById('view-bedeo');
  const box = view.querySelector('.bd-scroll');
  let muted = true, timer, observer;
  const findPost = id => db.posts.find(p => String(p.id) === id);
  const videos = () => db.posts
    .filter(p => p && p.video && p.isAd !== true && (navigator.onLine || p.offlineAvailable))
    .sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));

  function makeReel(p) {
    const el = document.createElement('article');
    const id = String(p.id);
    const name = p.author === ADMIN_USER ? 'LIBERTAG' : userDisplayName(p.author);
    el.className = 'bd-reel';
    el.dataset.id = id;
    el.innerHTML = `<video src="${escapeHTML(p.video)}" loop playsinline preload="none"></video>
      <div class="bd-info"><b>${escapeHTML(name)}</b><p>${escapeHTML(p.text || '')}</p></div>
      <div class="bd-side">
        <div><button data-a="like" aria-label="Beğen"><i class="fa-solid fa-heart"></i></button><span class="bd-likes"></span></div>
        <div><button data-a="comments" aria-label="Yorumlar"><i class="fa-solid fa-comment"></i></button><span class="bd-comments"></span></div>
        <div><button data-a="share" aria-label="Paylaş"><i class="fa-solid fa-share"></i></button></div>
      </div><div class="bd-bar"></div>`;
    const video = el.querySelector('video');
    video.ontimeupdate = () => el.querySelector('.bd-bar').style.width = (video.currentTime / video.duration * 100 || 0) + '%';
    let tap;
    video.onclick = e => {
      if (tap) { // çift dokunuş: beğen
        clearTimeout(tap); tap = null;
        const heart = document.createElement('i');
        heart.className = 'fa-solid fa-heart bd-heart';
        const r = el.getBoundingClientRect();
        heart.style.left = e.clientX - r.left + 'px';
        heart.style.top = e.clientY - r.top + 'px';
        el.append(heart);
        setTimeout(() => heart.remove(), 800);
        const post = findPost(id);
        if (post && !(post.likedBy || []).includes(currentUser)) like(id);
      } else tap = setTimeout(() => { tap = null; video.paused ? video.play().catch(() => {}) : video.pause(); }, 260);
    };
    observer.observe(el);
    return el;
  }

  async function like(id) {
    await toggleLike(db.posts.findIndex(p => String(p.id) === id));
    sync();
  }

  function sync() {
    const list = videos();
    const ids = new Set(list.map(p => String(p.id)));
    box.querySelectorAll('.bd-reel').forEach(el => { if (!ids.has(el.dataset.id)) el.remove(); });
    box.querySelector('.bd-empty')?.remove();
    const have = new Map([...box.children].map(el => [el.dataset.id, el]));
    list.forEach(p => {
      let el = have.get(String(p.id));
      if (!el) box.append(el = makeReel(p));
      const likes = p.likedBy || [];
      el.querySelector('[data-a=like]').classList.toggle('on', likes.includes(currentUser));
      el.querySelector('.bd-likes').textContent = likes.length;
      el.querySelector('.bd-comments').textContent = (p.comments || []).length;
    });
    if (!list.length) box.innerHTML = '<div class="bd-empty"><h3>Henüz video yok</h3><p>Keşfet’ten “Video Ekle” ile ilk videoyu paylaş.</p></div>';
  }

  function openComments(id) {
    view.querySelector('.bd-sheet')?.remove();
    const sheet = document.createElement('div');
    sheet.className = 'bd-sheet';
    sheet.innerHTML = `<div class="bd-row" style="justify-content:space-between"><b>Yorumlar</b><button class="btn btn-outline" data-a="close">Kapat</button></div>
      <div class="bd-list"></div><div class="bd-row"><input class="input-box" placeholder="Yorum yaz..."><button class="btn" data-a="send">Gönder</button></div>`;
    const draw = comments => sheet.querySelector('.bd-list').innerHTML = comments.length
      ? comments.map(c => `<p><b>${escapeHTML(userDisplayName(c.author))}</b><br>${escapeHTML(c.text)}</p>`).join('')
      : '<p>İlk yorumu sen yaz.</p>';
    draw(findPost(id)?.comments || []);
    const send = sheet.querySelector('[data-a=send]');
    send.onclick = async () => {
      const input = sheet.querySelector('input'), text = input.value.trim(), post = findPost(id);
      if (!text || !post) return;
      if (!currentUser) return showToast('Yorum için giriş yapmalısın.', 'error');
      send.disabled = true;
      try {
        if (!(await enforceMessageSafety(text, 'comment', { contentId: post.id }))) return;
        const comments = [...(post.comments || []), { author: currentUser, text, replies: [] }];
        await dataStore.collection('posts').doc(post.id).update({ comments });
        post.comments = comments; input.value = ''; draw(comments); sync();
        if (post.author !== currentUser) sendNotification(post.author, 'comment', `${userDisplayName(currentUser)} gönderine yorum yaptı: "${text.slice(0, 60)}"`, { postId: post.id });
      } catch (e) { showToast('Yorum gönderilemedi. Tekrar dene.', 'error'); }
      finally { send.disabled = false; }
    };
    view.append(sheet);
  }

  view.addEventListener('click', async e => {
    const button = e.target.closest('[data-a]');
    if (!button) return;
    const id = button.closest('.bd-reel')?.dataset.id, a = button.dataset.a;
    if (a === 'like') like(id);
    if (a === 'comments') openComments(id);
    if (a === 'close') button.closest('.bd-sheet').remove();
    if (a === 'sound') {
      muted = !muted;
      box.querySelectorAll('video').forEach(v => v.muted = muted);
      button.innerHTML = `<i class="fa-solid fa-volume-${muted ? 'xmark' : 'high'}"></i>`;
    }
    if (a === 'share') {
      const url = findPost(id)?.video;
      try {
        if (navigator.share) await navigator.share({ title: 'BEDEO', url });
        else { await navigator.clipboard.writeText(url); showToast('Video bağlantısı kopyalandı.', 'success'); }
      } catch (_) {}
    }
  });

  function stop() {
    clearInterval(timer);
    box.querySelectorAll('video').forEach(v => v.pause());
    view.querySelector('.bd-sheet')?.remove();
  }
  function start() {
    observer ||= new IntersectionObserver(entries => entries.forEach(({ target, intersectionRatio }) => {
      const v = target.querySelector('video');
      if (intersectionRatio >= .6 && view.classList.contains('active')) { v.muted = muted; v.play().catch(() => {}); }
      else v.pause();
    }), { root: box, threshold: [0, .6] });
    document.querySelectorAll('#feedContainer video').forEach(v => v.pause());
    sync();
    box.querySelectorAll('.bd-reel').forEach(el => { observer.unobserve(el); observer.observe(el); });
    clearInterval(timer);
    timer = setInterval(() => view.classList.contains('active') && !document.hidden ? sync() : stop(), 2000);
  }

  const original = window.switchView;
  window.switchView = id => {
    if (id !== 'bedeo') stop();
    original(id);
    if (id === 'bedeo') start();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) box.querySelectorAll('video').forEach(v => v.pause());
  });
})();
