/* ============================================================
   DB · fotografije u IndexedDB (ako ne radi, u memoriji)
   meta: {id, scope, ts, w, h, caption, thumb:Blob}   full: Blob (JPEG)
   ============================================================ */
(function () {
  const NAME = 'operacija-nadja2', mem = { meta: new Map(), full: new Map() };
  let db = null, useMem = false;

  function open() {
    return new Promise((res) => {
      if (!window.indexedDB) { useMem = true; return res(); }
      let req; try { req = indexedDB.open(NAME, 1); } catch (e) { useMem = true; return res(); }
      req.onupgradeneeded = () => { const d = req.result; d.createObjectStore('meta', { keyPath: 'id' }); d.createObjectStore('full'); };
      req.onsuccess = () => { db = req.result; res(); };
      req.onerror = req.onblocked = () => { useMem = true; res(); };
    });
  }
  function tx(store, mode, fn) {
    return new Promise((res, rej) => {
      if (useMem || !db) return rej(new Error('mem'));
      let t; try { t = db.transaction(store, mode); } catch (e) { return rej(e); }
      const s = t.objectStore(store); const r = fn(s);
      t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error);
    });
  }
  async function all() {
    if (useMem) return Array.from(mem.meta.values());
    try { return (await tx('meta', 'readonly', (s) => s.getAll())) || []; } catch (e) { useMem = true; return Array.from(mem.meta.values()); }
  }
  async function saveMeta(m) { mem.meta.set(m.id, m); if (!useMem) { try { await tx('meta', 'readwrite', (s) => s.put(m)); } catch (e) { /* ostaje u memoriji */ } } }
  async function saveFull(id, blob) { mem.full.set(id, blob); if (!useMem) { try { await tx('full', 'readwrite', (s) => s.put(blob, id)); } catch (e) { } } }
  async function getFull(id) {
    if (mem.full.has(id)) return mem.full.get(id);
    if (useMem) return null;
    try { const b = await tx('full', 'readonly', (s) => s.get(id)); return b || null; } catch (e) { return null; }
  }
  async function del(id) {
    mem.meta.delete(id); mem.full.delete(id);
    if (!useMem) { try { await tx('meta', 'readwrite', (s) => s.delete(id)); await tx('full', 'readwrite', (s) => s.delete(id)); } catch (e) { } }
  }

  async function decode(file) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      return new Promise((res, rej) => {
        const u = URL.createObjectURL(file), im = new Image();
        im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 4000); };
        im.onerror = () => rej(new Error('decode'));
        im.src = u;
      });
    }
  }
  function toBlob(cv, q) { return new Promise((res) => { if (cv.toBlob) cv.toBlob((b) => res(b), 'image/jpeg', q); else { const a = atob(cv.toDataURL('image/jpeg', q).split(',')[1]), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); res(new Blob([u], { type: 'image/jpeg' })); } }); }
  function scaled(src, sw, sh, max) {
    const k = Math.min(1, max / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, w, h); return cv;
  }
  async function addPhoto(file, scope) {
    const src = await decode(file), sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight;
    const full = scaled(src, sw, sh, 1600), th = scaled(full, full.width, full.height, 420);
    const meta = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), scope, ts: Date.now(), w: full.width, h: full.height, caption: '', thumb: await toBlob(th, .8) };
    await saveFull(meta.id, await toBlob(full, .84)); await saveMeta(meta);
    if (src.close) src.close();
    return meta;
  }
  async function persist() { try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) { } return false; }

  window.DB = { open, all, saveMeta, getFull, del, addPhoto, persist, get mem() { return useMem; } };
})();
