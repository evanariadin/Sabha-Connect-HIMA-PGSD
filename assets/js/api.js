/* =====================================================================
 * CAKRA SABHA CONNECT 2027 — Lapisan Abstraksi Data (assets/js/api.js)
 *
 * Dua mode:
 *   - lokal    : fallback localStorage / IndexedDB (perilaku UI identik)
 *   - supabase : aktif otomatis bila SUPABASE_URL & SUPABASE_ANON_KEY
 *                terisi di assets/js/config.js (atau window.CSA_CONFIG)
 *
 * Dimuat sebelum 01-core.js. Tidak mengubah tampilan atau daftar menu.
 * Pada mode Supabase, penyimpanan aplikasi (save -> localStorage.setItem)
 * dicerminkan ke tabel Supabase dan data di-hydrate ke cache lokal agar
 * seluruh fungsi sinkron lama tetap bekerja tanpa mengubah kode UI.
 * ===================================================================== */
(function () {
  "use strict";

  // Pemetaan kunci localStorage aplikasi -> tabel di supabase/schema.sql
  var KEY_TABLE = {
    csx_members: "members",
    cash: "transactions",
    attendance: "attendance",
    approval: "approvals",
    sapa: "aspirations",
    docs: "archives",
    gallery: "gallery",
    awards: "gallery",
    csx_paid: "dues",
    csx_det: "dues",
    csx_log: "audit_logs"
  };
  var TABLES = ["members", "dues", "transactions", "attendance", "approvals", "aspirations", "archives", "gallery", "audit_logs"];
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var state = {
    mode: "local",
    client: null,
    config: null,
    role: "Anggota",
    user: null,
    internal: false,
    hydrated: false,
    syncing: false
  };

  function isPlaceholder(url, key) {
    return !url || !key ||
      /^https:\/\/xxxxxxxx/.test(url) ||
      /^your-public-anon-key$/i.test(key);
  }

  function loadScript(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = function () { no(new Error("Gagal memuat " + src)); };
      document.head.appendChild(s);
    });
  }

  function loadOptionalConfig(src) {
    return new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { ok(true); };
      s.onerror = function () { ok(false); };
      document.head.appendChild(s);
    });
  }

  function mergeConfig() {
    var c = window.CSA_CONFIG || {};
    return {
      SUPABASE_URL: c.SUPABASE_URL || window.SUPABASE_URL || "",
      SUPABASE_ANON_KEY: c.SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY || "",
      SUPABASE_SDK_URL: c.SUPABASE_SDK_URL || "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js",
      STORAGE_BUCKET: c.STORAGE_BUCKET || "csa-files"
    };
  }

  // --- Pembantu penyimpanan lokal (menggunakan helper aplikasi bila sudah tersedia) ---
  var origSetItem = localStorage.setItem.bind(localStorage);
  var origGetItem = localStorage.getItem.bind(localStorage);

  function localGet(key, fallback) {
    try { var raw = origGetItem(key); return raw === null ? fallback : JSON.parse(raw); }
    catch (e) { return fallback; }
  }
  function localSet(key, value) {
    state.internal = true;
    try { origSetItem(key, JSON.stringify(value)); }
    finally { state.internal = false; }
  }
  function localRead(key, def) {
    if (typeof read === "function") return read(key, def);
    return localGet(key, def);
  }
  function localSave(key, value) {
    if (typeof save === "function") return save(key, value);
    return origSetItem(key, JSON.stringify(value));
  }
  function localHist(text) {
    if (typeof hist === "function") return hist(text);
    var h = localGet("csx_log", []);
    h.unshift(new Date().toLocaleString("id-ID") + " · " + text);
    localSet("csx_log", h.slice(0, 500));
  }

  function matchFilters(row, filters) {
    if (!filters) return true;
    return Object.keys(filters).every(function (k) { return String(row[k]) === String(filters[k]); });
  }
  function ok(data) { return Promise.resolve({ data: data, error: null }); }
  function fail(e) { return Promise.resolve({ data: null, error: e }); }

  function duesRowsLocal() {
    var paid = localRead("csx_paid", {}), det = localRead("csx_det", {}), list = [];
    Object.keys(det).forEach(function (k) {
      var p = k.split("|"), d = det[k] || {};
      list.push({
        id: UUID.test(k) ? k : undefined, year: +p[0], member_name: p[1], month: +p[2] + 1,
        status: paid[k] ? "Sudah Dibayar" : (d.status || "Belum Dibayar"),
        amount: +(d.amount || 0), paid_at: d.date || null, proof_path: d.proof || null, note: d.note || null
      });
    });
    return list;
  }

  function localList(table, filters) {
    if (table === "dues") return ok(duesRowsLocal().filter(function (r) { return matchFilters(r, filters); }));
    var map = {
      members: "csx_members", transactions: "cash", attendance: "attendance",
      approvals: "approval", aspirations: "sapa", archives: "docs",
      gallery: "gallery", audit_logs: "csx_log"
    };
    var key = map[table] || table;
    var rows = localRead(key, table === "audit_logs" ? [] : []);
    if (table === "audit_logs") {
      rows = rows.map(function (t, i) { return { id: i + 1, action: "catatan", detail: t }; });
    }
    if (table === "gallery") {
      rows = rows.concat(localRead("awards", []).map(function (r) { return Object.assign({ kind: "Prestasi" }, r); }));
    }
    return ok((Array.isArray(rows) ? rows : []).filter(function (r) { return matchFilters(r, filters); }));
  }
  function localInsert(table, row) {
    if (table === "dues") return localUpdate(table, row.id || (row.year + "|" + row.member_name + "|" + row.month), row);
    if (table === "audit_logs") { localHist(String(row.detail || row.action || "")); return ok(row); }
    var map = { members: "csx_members", transactions: "cash", attendance: "attendance", approvals: "approval", aspirations: "sapa", archives: "docs", gallery: "gallery" };
    var key = map[table] || table, rows = localRead(key, []);
    var item = Object.assign({ id: row.id || "local-" + Date.now() }, row);
    rows.push(item);
    localSave(key, rows);
    localHist("Ditambah (" + table + "): " + (item.title || item.name || item.note || item.id));
    return ok(item);
  }
  function localUpdate(table, id, patch) {
    if (table === "dues") {
      var det = localRead("csx_det", {}), paid = localRead("csx_paid", {});
      var p = String(id).split("|"), k = (patch.year || p[0]) + "|" + (patch.member_name || p[1]) + "|" + (patch.month || p[2]);
      var row = Object.assign({}, det[k], patch);
      det[k] = { status: row.status, amount: row.amount, date: row.paid_at, note: row.note, proof: row.proof_path };
      patch.status === "Sudah Dibayar" ? (paid[k] = 1) : delete paid[k];
      localSave("csx_det", det); localSave("csx_paid", paid);
      localHist("Iuran diperbarui: " + k);
      return ok(Object.assign({ id: k }, row));
    }
    var map = { members: "csx_members", transactions: "cash", attendance: "attendance", approvals: "approval", aspirations: "sapa", archives: "docs", gallery: "gallery" };
    var key = map[table] || table, rows = localRead(key, []);
    var idx = rows.findIndex(function (r) { return String(r.id) === String(id); });
    if (idx < 0) return fail(new Error("Data tidak ditemukan (" + table + ")"));
    rows[idx] = Object.assign({}, rows[idx], patch);
    localSave(key, rows);
    localHist("Diubah (" + table + "): " + id);
    return ok(rows[idx]);
  }
  function localRemove(table, id) {
    if (table === "dues") {
      var det = localRead("csx_det", {}), paid = localRead("csx_paid", {});
      delete det[id]; delete paid[id];
      localSave("csx_det", det); localSave("csx_paid", paid);
      return ok({ id: id });
    }
    var map = { members: "csx_members", transactions: "cash", attendance: "attendance", approvals: "approval", aspirations: "sapa", archives: "docs", gallery: "gallery" };
    var key = map[table] || table, rows = localRead(key, []);
    localSave(key, rows.filter(function (r) { return String(r.id) !== String(id); }));
    localHist("Dihapus (" + table + "): " + id);
    return ok({ id: id });
  }

  // --- Adaptor Supabase ---
  function sbQuery(table, filters) {
    var q = state.client.from(table).select("*");
    if (filters) Object.keys(filters).forEach(function (k) { q = q.eq(k, filters[k]); });
    return q;
  }
  function sbList(table, filters) {
    return sbQuery(table, filters).then(function (r) { return { data: r.data || [], error: r.error || null }; });
  }
  function sbInsert(table, row) {
    return state.client.from(table).insert(row).select().single()
      .then(function (r) { return { data: r.data, error: r.error || null }; });
  }
  function sbUpdate(table, id, patch) {
    return state.client.from(table).update(patch).eq("id", id).select().single()
      .then(function (r) { return { data: r.data, error: r.error || null }; });
  }
  function sbRemove(table, id) {
    return state.client.from(table).delete().eq("id", id)
      .then(function (r) { return { data: r.data, error: r.error || null }; });
  }

  // --- Jembatan dua arah: cache lokal <-> Supabase (hanya mode produksi) ---
  function naturalKey(table, row) {
    switch (table) {
      case "members": return "n:" + (row.name || "");
      case "transactions": return "t:" + [row.date, row.source, row.type, row.note, row.amount].join("|");
      case "attendance": return "a:" + [row.eventId || row.event_id, row.name].join("|");
      case "approvals": return "p:" + [row.title, row.number, row.date].join("|");
      case "aspirations": return "s:" + [row.title, row.date, row.body].join("|");
      case "archives": return "d:" + [row.title, row.number, row.date].join("|");
      case "gallery": return "g:" + [row.title, row.url, row.kind].join("|");
      case "dues": return "d:" + [row.year, row.member_name, row.month].join("|");
      case "audit_logs": return "l:" + String(row.detail || row.action || "");
      default: return "i:" + (row.id || JSON.stringify(row));
    }
  }
  function toDbRow(table, row, kind) {
    var out = Object.assign({}, row);
    if (UUID.test(String(out.id || "")) === false) delete out.id;
    switch (table) {
      case "members":
        return { id: out.id, name: out.name, role: out.role, division: out.division, photo_url: out.photo || out.photo_url, phone: out.phone };
      case "transactions":
        return { id: out.id, date: out.date, source: out.source, type: out.type, note: out.note, amount: out.amount, proof_path: out.proof || out.proof_path };
      case "attendance":
        return { id: out.id, event_id: out.eventId || out.event_id, event_title: out.event || out.event_title, name: out.name, division: out.division, status: out.status, note: out.note, recorded_at: out.time || out.recorded_at };
      case "approvals":
        return { id: out.id, number: out.number, author: out.author, division: out.division, category: out.category, title: out.title, description: out.desc || out.description, date: out.date, note: out.note, status: out.status, log: out.log };
      case "aspirations":
        return { id: out.id, title: out.title, category: out.category, body: out.body, name: out.name, contact: out.contact, file_path: out.file || out.file_path, date: out.date, status: out.status, reply: out.reply, publik: out.publik || "Tidak" };
      case "archives":
        return { id: out.id, title: out.title, number: out.number, category: out.category, date: out.date, author: out.author, division: out.division, description: out.desc || out.description, file_path: out.file || out.file_path, url: out.url };
      case "gallery":
        return { id: out.id, title: out.title, type: out.type || "Foto", description: out.desc || out.description, date: out.date, category: out.category, activity: out.activity, division: out.division, file_path: out.file || out.file_path, url: out.url, kind: kind || out.kind || "Dokumentasi" };
      case "dues":
        return { id: out.id, year: out.year, member_name: out.member_name, month: out.month, status: out.status, amount: out.amount, paid_at: out.paid_at, proof_path: out.proof_path, note: out.note };
      default: return out;
    }
  }
  function fromDbRow(table, row) {
    switch (table) {
      case "members": return { id: row.id, name: row.name, role: row.role, division: row.division, photo: row.photo_url, phone: row.phone };
      case "transactions": return { id: row.id, date: row.date, source: row.source, type: row.type, note: row.note, amount: row.amount, proof: row.proof_path };
      case "attendance": return { id: row.id, eventId: row.event_id, event: row.event_title, name: row.name, division: row.division, status: row.status, note: row.note, time: row.recorded_at };
      case "approvals": return { id: row.id, number: row.number, author: row.author, division: row.division, category: row.category, title: row.title, desc: row.description, date: row.date, note: row.note, status: row.status, log: row.log };
      case "aspirations": return { id: row.id, title: row.title, category: row.category, body: row.body, name: row.name, contact: row.contact, file: row.file_path, date: row.date, status: row.status, reply: row.reply, publik: row.publik };
      case "archives": return { id: row.id, title: row.title, number: row.number, category: row.category, date: row.date, author: row.author, division: row.division, desc: row.description, file: row.file_path, url: row.url };
      case "gallery": return { id: row.id, title: row.title, type: row.type, desc: row.description, date: row.date, category: row.category, activity: row.activity, division: row.division, file: row.file_path, url: row.url, kind: row.kind };
      case "dues": return { id: row.id, year: row.year, member_name: row.member_name, month: row.month, status: row.status, amount: row.amount, paid_at: row.paid_at, proof_path: row.proof_path, note: row.note };
      default: return row;
    }
  }
  function cacheRows(key) {
    var v = localGet(key, []);
    return Array.isArray(v) ? v : [];
  }
  function duesFromCache() {
    var det = localGet("csx_det", {}), paid = localGet("csx_paid", {}), rows = [];
    Object.keys(det).forEach(function (k) {
      var p = k.split("|"), d = det[k] || {};
      rows.push({ id: UUID.test(k) ? k : undefined, year: +p[0], member_name: p[1], month: +p[2] + 1,
        status: paid[k] ? "Sudah Dibayar" : (d.status || "Belum Dibayar"),
        amount: +(d.amount || 0), paid_at: d.date || null, proof_path: d.proof || null, note: d.note || null });
    });
    return rows;
  }
  function syncError(e) {
    console.warn("[CSA API] Sinkronisasi Supabase gagal:", e && e.message ? e.message : e);
    window.dispatchEvent(new CustomEvent("csa:sync-error", { detail: e }));
  }
  function syncTable(table, nextRows, prevRows, cacheKey) {
    var prevList = Object.keys(prevRows).map(function (id) { return prevRows[id]; });
    var prevById = {}, nextKeys = {};
    prevRows.forEach(function (r) { if (UUID.test(String(r.id || ""))) prevById[r.id] = r; });
    nextRows.forEach(function (r) { nextKeys[naturalKey(table, r)] = r; });
    var tasks = [], ops = [];
    Object.keys(prevById).forEach(function (id) {
      if (!nextKeys[naturalKey(table, prevById[id])]) {
        tasks.push(api.remove(table, id));
        ops.push({ type: "remove", key: naturalKey(table, prevById[id]) });
      }
    });
    nextRows.forEach(function (r) {
      var k = naturalKey(table, r);
      var existing = prevList.find(function (p) { return naturalKey(table, p) === k; });
      if (!existing) {
        tasks.push(api.insert(table, toDbRow(table, r)));
        ops.push({ type: "insert", key: k });
      } else if (JSON.stringify(fromDbRow(table, existing)) !== JSON.stringify(r)) {
        tasks.push(api.update(table, existing.id, toDbRow(table, r)));
        ops.push({ type: "update", key: k });
      }
    });
    return Promise.all(tasks).then(function (results) {
      var changed = false;
      results.forEach(function (r, i) {
        if (r && r.error) syncError(r.error);
        if (r && r.data && r.data.id && ops[i] && ops[i].type === "insert") {
          nextRows.forEach(function (row) {
            if (row.id || naturalKey(table, row) !== ops[i].key) return;
            row.id = r.data.id;
            changed = true;
          });
        }
      });
      // Simpan ID server ke cache tanpa memicu sinkronisasi ulang
      if (changed && cacheKey) {
        if (cacheKey === "csx_det") {
          var det = localGet("csx_det", {});
          nextRows.forEach(function (row) {
            var k = [row.year, row.member_name, (+row.month || 1) - 1].join("|");
            if (det[k] && row.id) { det[k].id = row.id; changed = true; }
          });
          localSet("csx_det", det);
        } else {
          localSet(cacheKey, nextRows);
        }
      }
    }).catch(syncError);
  }
  function syncWrite(key, value, prevSnapshot) {
    if (state.mode !== "supabase" || state.internal || state.syncing) return;
    state.syncing = true;
    var isDues = key === "csx_paid" || key === "csx_det";
    var prev = prevSnapshot || (isDues ? duesFromCache() : cacheRows(key));
    var next = isDues ? duesFromCache() : (Array.isArray(value) ? value.map(function (r) { return Object.assign({}, r); }) : []);
    Promise.resolve().then(function () {
      if (key === "awards") return syncTable("gallery", next.map(function (r) { return Object.assign({}, r, { kind: "Prestasi" }); }), prev, null);
      if (key === "gallery") return syncTable("gallery", next.map(function (r) { return Object.assign({}, r, { kind: "Dokumentasi" }); }), prev, key);
      if (isDues) return syncTable("dues", next, prev, "csx_det");
      return syncTable(KEY_TABLE[key], next, prev, key);
    }).catch(syncError).then(function () { state.syncing = false; });
  }
  function installBridge() {
    if (state.bridgeInstalled) return;
    state.bridgeInstalled = true;
    localStorage.setItem = function (k, v) {
      var prev = null;
      try {
        prev = (k === "csx_paid" || k === "csx_det") ? duesFromCache() : cacheRows(k);
      } catch (e) {}
      origSetItem(k, v);
      if (!state.internal) {
        var parsed;
        try { parsed = JSON.parse(v); } catch (e) { return; }
        syncWrite(k, parsed, prev);
      }
    };
  }
  function hydrate() {
    if (state.mode !== "supabase" || state.hydrated) return Promise.resolve();
    state.hydrated = true;
    installBridge();
    return Promise.all(TABLES.map(function (t) { return api.list(t); })).then(function (results) {
      var byTable = {};
      TABLES.forEach(function (t, i) { byTable[t] = results[i].data || []; });
      var put = function (key, rows) {
        if (rows.length && JSON.stringify(localGet(key, [])) !== JSON.stringify(rows)) localSet(key, rows);
      };
      put("csx_members", byTable.members.map(fromDbRow.bind(null, "members")));
      put("cash", byTable.transactions.map(fromDbRow.bind(null, "transactions")));
      put("attendance", byTable.attendance.map(fromDbRow.bind(null, "attendance")));
      put("approval", byTable.approvals.map(fromDbRow.bind(null, "approvals")));
      put("sapa", byTable.aspirations.map(fromDbRow.bind(null, "aspirations")));
      put("docs", byTable.archives.map(fromDbRow.bind(null, "archives")));
      put("gallery", byTable.gallery.filter(function (r) { return r.kind !== "Prestasi"; }).map(fromDbRow.bind(null, "gallery")));
      put("awards", byTable.gallery.filter(function (r) { return r.kind === "Prestasi"; }).map(fromDbRow.bind(null, "gallery")));
      if (byTable.dues.length) {
        var det = localGet("csx_det", {}), paid = localGet("csx_paid", {});
        byTable.dues.forEach(function (r) {
          var k = [r.year, r.member_name, (+r.month || 1) - 1].join("|");
          det[k] = { status: r.status, amount: r.amount, date: r.paid_at, note: r.note, proof: r.proof_path, id: r.id };
          if (r.status === "Sudah Dibayar") paid[k] = 1;
        });
        localSet("csx_det", det); localSet("csx_paid", paid);
      }
      if (byTable.audit_logs.length) {
        localSet("csx_log", byTable.audit_logs.map(function (r) { return r.detail || r.action || ""; }));
      }
      if (typeof render === "function") render();
    }).catch(syncError);
  }

  // --- API publik ---
  var api = {
    get mode() { return state.mode; },
    get client() { return state.client; },
    get role() { return state.role; },
    get user() { return state.user; },
    ready: null,
    list: function (t, f) {
      if (TABLES.indexOf(t) < 0) return fail(new Error("Tabel tidak dikenal: " + t));
      return state.mode === "supabase" ? sbList(t, f) : localList(t, f);
    },
    get: function (t, id) {
      return api.list(t).then(function (r) {
        if (r.error) return r;
        return ok((r.data || []).find(function (x) { return String(x.id) === String(id); }) || null);
      });
    },
    insert: function (t, row) {
      if (TABLES.indexOf(t) < 0) return fail(new Error("Tabel tidak dikenal: " + t));
      return state.mode === "supabase" ? sbInsert(t, row) : localInsert(t, row);
    },
    update: function (t, id, patch) {
      if (TABLES.indexOf(t) < 0) return fail(new Error("Tabel tidak dikenal: " + t));
      return state.mode === "supabase" ? sbUpdate(t, id, patch) : localUpdate(t, id, patch);
    },
    remove: function (t, id) {
      if (TABLES.indexOf(t) < 0) return fail(new Error("Tabel tidak dikenal: " + t));
      return state.mode === "supabase" ? sbRemove(t, id) : localRemove(t, id);
    },
    audit: function (action, table, recordId, detail) {
      return api.insert("audit_logs", {
        action: action, table_name: table, record_id: recordId ? String(recordId) : null,
        detail: detail || null
      });
    },
    hydrate: hydrate,
    signIn: function (email, password) {
      if (!state.client) return Promise.reject(new Error("Supabase belum aktif"));
      return state.client.auth.signInWithPassword({ email: email, password: password });
    },
    signUp: function (email, password) {
      if (!state.client) return Promise.reject(new Error("Supabase belum aktif"));
      return state.client.auth.signUp({ email: email, password: password });
    },
    signOut: function () {
      if (!state.client) return Promise.resolve({ error: null });
      return state.client.auth.signOut();
    },
    session: function () {
      if (!state.client) return Promise.resolve({ data: { session: null }, error: null });
      return state.client.auth.getSession();
    },
    onAuthChange: function (cb) {
      if (!state.client) return { data: { subscription: { unsubscribe: function () {} } } };
      return state.client.auth.onAuthStateChange(cb);
    },
    uploadFile: function (file, folder) {
      if (!state.client) return fail(new Error("Supabase belum aktif"));
      var path = (folder || "umum") + "/" + Date.now() + "-" + file.name.replace(/[^\w.-]/g, "_");
      return state.client.storage.from(state.config.STORAGE_BUCKET).upload(path, file)
        .then(function (r) { return r.error ? { data: null, error: r.error } : { data: { path: path }, error: null }; });
    },
    signedUrl: function (path) {
      if (!state.client) return ok("");
      return state.client.storage.from(state.config.STORAGE_BUCKET).createSignedUrl(path, 3600)
        .then(function (r) { return r.error ? { data: null, error: r.error } : { data: r.data.signedUrl, error: null }; });
    }
  };

  function refreshRole(user) {
    state.user = user || null;
    if (!user) {
      state.role = "Anggota";
      return Promise.resolve("Anggota");
    }
    return state.client.from("members").select("role").eq("user_id", user.id).maybeSingle()
      .then(function (r) {
        state.role = (r.data && r.data.role) || "Anggota";
        // Sinkronkan peran asli ke hak akses UI (menggantikan simulasi peran)
        try { role = state.role; csxAdmin = typeof can === "function" ? can() : false; } catch (e) {}
        window.dispatchEvent(new CustomEvent("csa:auth", { detail: { user: state.user, role: state.role } }));
        if (typeof render === "function") render();
        return state.role;
      });
  }

  // --- Antarmuka login yang menggantikan "Simulasi peran" hanya di mode produksi ---
  function setupAuthUI() {
    // Hapus dropdown simulasi peran dan tombol mode admin demo
    var demo = document.querySelector('select[aria-label="Simulasi peran"]');
    if (demo) demo.remove();
    var row = document.querySelector(".topbar .row");
    if (!row) return;
    Array.prototype.slice.call(row.querySelectorAll("button")).forEach(function (b) {
      if (b.textContent === "Mode admin" || b.textContent === "Keluar admin") b.remove();
    });
    if (document.getElementById("csaAuthBtn")) return;

    var info = document.createElement("span");
    info.className = "small muted";
    info.id = "csaAuthInfo";
    var btn = document.createElement("button");
    btn.className = "secondary";
    btn.id = "csaAuthBtn";
    btn.textContent = "Login";
    row.appendChild(info);
    row.appendChild(btn);

    function paint() {
      info.textContent = state.user ? (state.user.email + " · " + state.role) : "";
      btn.textContent = state.user ? "Keluar" : "Login";
    }
    function openLogin() {
      var box = document.getElementById("csxbox");
      if (!box) return;
      box.innerHTML =
        '<h3>Login CAKRA SABHA CONNECT</h3>' +
        '<form id="csaLoginForm" style="text-align:left">' +
        '<label>Email</label><input name="email" type="email" required>' +
        '<label>Kata sandi</label><input name="password" type="password" required minlength="6">' +
        '<div class="row" style="margin-top:12px">' +
        '<button type="submit" id="csaSignIn">Masuk</button>' +
        '<button type="button" class="secondary" id="csaSignUp">Daftar</button>' +
        '<button type="button" class="ghost" id="csaClose">Tutup</button>' +
        '</div><p class="small muted" id="csaAuthMsg"></p></form>';
      var form = box.querySelector("#csaLoginForm");
      var msg = box.querySelector("#csaAuthMsg");
      box.querySelector("#csaClose").onclick = function () { box.close(); };
      function handle(isRegister) {
        var fd = new FormData(form), email = String(fd.get("email") || ""), pass = String(fd.get("password") || "");
        msg.textContent = "Memproses...";
        var task = isRegister ? api.signUp(email, pass) : api.signIn(email, pass);
        task.then(function (r) {
          if (r.error) { msg.textContent = r.error.message; return; }
          if (isRegister && !(r.data && r.data.session)) {
            msg.textContent = "Pendaftaran berhasil. Cek email untuk verifikasi lalu masuk.";
            return;
          }
          box.close();
          refreshRole(r.data && r.data.session ? r.data.session.user : state.user).then(paint);
        }).catch(function (e) { msg.textContent = e.message; });
      }
      form.onsubmit = function (e) { e.preventDefault(); handle(false); };
      box.querySelector("#csaSignUp").onclick = function () { handle(true); };
      if (!box.open) box.showModal();
    }

    btn.onclick = function () {
      if (state.user) api.signOut().then(paint);
      else openLogin();
    };
    api.onAuthChange(function (_event, session) {
      refreshRole(session ? session.user : null).then(paint);
    });
    api.session().then(function (r) {
      refreshRole(r.data && r.data.session ? r.data.session.user : null).then(paint);
    });
    paint();
    hydrate();
  }

  function init() {
    return loadOptionalConfig("assets/js/config.js").then(function () {
      state.config = mergeConfig();
      if (isPlaceholder(state.config.SUPABASE_URL, state.config.SUPABASE_ANON_KEY)) {
        state.mode = "local";
        return api;
      }
      var sdk = !window.supabase ? loadScript(state.config.SUPABASE_SDK_URL) : Promise.resolve();
      return sdk.then(function () {
        if (!window.supabase || !window.supabase.createClient) throw new Error("Supabase SDK tidak tersedia");
        state.client = window.supabase.createClient(state.config.SUPABASE_URL, state.config.SUPABASE_ANON_KEY);
        state.mode = "supabase";
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", setupAuthUI, { once: true });
        } else {
          setupAuthUI();
        }
        return api;
      }).catch(function (e) {
        console.warn("[CSA API] Supabase tidak aktif, memakai Mode Lokal:", e.message);
        state.client = null;
        state.mode = "local";
        return api;
      });
    });
  }

  api.ready = init();
  window.CSA_API = api;
})();
