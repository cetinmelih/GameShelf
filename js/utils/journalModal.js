/**
 * GameShelf Reusable Journal, Rating & Review Overlay Modal
 * Opens directly on catalog / showcase pages without navigating away.
 */
(function () {
  let activeGameId = null;
  let activeGame = null;
  let onUpdatedCallback = null;

  function isEn() {
    return (localStorage.getItem("gs_ui_lang") || "tr") === "en";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureMarkup() {
    if (document.getElementById("gsQuickJournalOverlay")) return;

    const html = `
  <div class="gs-journal-backdrop" id="gsQuickJournalBackdrop"></div>
  <section class="gs-journal-overlay" id="gsQuickJournalOverlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Oyun Günlüğü & İnceleme">
    <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-secondary border-opacity-25">
      <div>
        <h2 class="gs-section-title mb-0" id="gsQjHeading">Oyun Günlüğüm, Puanlama &amp; İnceleme</h2>
        <div class="small text-secondary mt-1" id="gsQjSubheading">Koleksiyon durumunu, oynayış geçmişini, puanını ve incelemeni tek yerden yönet.</div>
      </div>
      <button type="button" class="btn btn-sm gs-btn-outline" id="gsQjCloseBtn">
        <i class="fa fa-times me-1"></i> <span id="gsQjCloseLabel">Kapat</span>
      </button>
    </div>

    <div class="row g-3">
      <!-- Sol Sütun: Puanlama & İnceleme Yazma -->
      <div class="col-lg-6">
        <div class="gs-overlay-pane d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <h3 class="h6 fw-semibold mb-0"><i class="fa fa-star me-2" style="color:var(--gs-accent);"></i><span id="gsQjRateTitle">Puanla ve İnceleme Yaz</span></h3>
              <div class="d-flex align-items-center gap-2">
                <div class="gs-star-picker" id="gsQjStarPicker" title="Puan vermek için tıklayın (sol yarı: .5, sağ yarı: tam)"></div>
                <button type="button" class="btn btn-sm btn-link text-secondary text-decoration-none p-0" id="gsQjClearRatingBtn" style="display:none;">Temizle</button>
              </div>
            </div>
            <p class="text-secondary mb-3" style="font-size: 0.78rem;" id="gsQjRateHint">
              Koleksiyonuna eklemeden de puan verebilir veya yazılı inceleme paylaşabilirsin.
            </p>

            <form id="gsQjReviewForm" class="d-flex flex-column gap-2">
              <div>
                <input type="text" id="gsQjReviewTitle" class="gs-input" placeholder="İnceleme başlığı (isteğe bağlı)" />
              </div>
              <div>
                <textarea id="gsQjReviewContent" rows="4" class="gs-textarea" placeholder="Oyun hakkındaki düşüncelerin (isteğe bağlı)..."></textarea>
              </div>
              <div class="d-flex justify-content-end mt-1">
                <button type="submit" class="btn gs-btn-primary" id="gsQjSubmitReviewBtn">
                  <i class="fa fa-paper-plane me-2"></i>İncelemeyi Yayınla
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Sağ Sütun: Koleksiyon Durumu & Çoklu Playthrough Kaydı -->
      <div class="col-lg-6">
        <div class="gs-overlay-pane">
          <h3 class="h6 fw-semibold mb-2"><i class="fa fa-bookmark me-2" style="color:var(--gs-accent);"></i><span id="gsQjJournalTitle">Oyun Günlüğüm &amp; Oynayış Geçmişi</span></h3>
          <form id="gsQjCollectionForm" class="d-flex flex-column gap-2 mb-3">
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label text-secondary mb-1" style="font-size:0.75rem;" id="gsQjStatusLabel">Durum</label>
                <select id="gsQjStatus" class="gs-select">
                  <option value="backlog">📚 Backlog / Want to Play</option>
                  <option value="playing">🎮 Playing</option>
                  <option value="completed">🏆 Completed</option>
                  <option value="dropped">⛔ Dropped</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label text-secondary mb-1" style="font-size:0.75rem;" id="gsQjVisLabel">Profil Görünürlüğü</label>
                <select id="gsQjVisibility" class="gs-select">
                  <option value="public" id="gsQjVisPublic">Herkese Açık</option>
                  <option value="private" id="gsQjVisPrivate">Gizli (Sadece Ben)</option>
                </select>
              </div>
            </div>
            <div>
              <label class="form-label text-secondary mb-1" style="font-size:0.75rem;" id="gsQjNotesLabel">Kişisel Notlar (isteğe bağlı)</label>
              <textarea id="gsQjNotes" rows="2" class="gs-textarea" placeholder="Kısa notun..."></textarea>
            </div>
            <div class="d-flex gap-2">
              <button type="submit" class="btn gs-btn-primary flex-grow-1" id="gsQjSaveJournalBtn">Günlüğü Kaydet</button>
              <button type="button" id="gsQjRemoveBtn" class="btn gs-btn-outline text-danger" style="display:none;" title="Koleksiyondan Kaldır">
                <i class="fa fa-trash"></i>
              </button>
            </div>
          </form>

          <div class="border-top border-secondary border-opacity-25 pt-2">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="fw-semibold" style="font-size:0.82rem;" id="gsQjPtHeading">Oynayış Geçmişi (Playthroughs)</span>
              <span class="badge bg-dark border border-secondary" id="gsQjPlaytimeSummary" style="display:none;"></span>
            </div>
            <div id="gsQjPlaythroughList" class="d-flex flex-column gap-2 mb-2" style="max-height: 115px; overflow-y: auto;"></div>

            <form id="gsQjPlaythroughForm" class="d-flex flex-column gap-2 pt-1">
              <div class="row g-2">
                <div class="col-6">
                  <input type="date" id="gsQjPtStart" class="gs-input form-control-sm" title="Başlangıç Tarihi (İsteğe bağlı)" />
                </div>
                <div class="col-6">
                  <input type="date" id="gsQjPtEnd" class="gs-input form-control-sm" title="Bitiş Tarihi (İsteğe bağlı)" />
                </div>
              </div>
              <div class="row g-2">
                <div class="col-5">
                  <input type="number" step="0.5" min="0" id="gsQjPtHours" class="gs-input form-control-sm" placeholder="Süre (saat)" />
                </div>
                <div class="col-7">
                  <input type="text" id="gsQjPtNotes" class="gs-input form-control-sm" placeholder="Oynayış notu..." />
                </div>
              </div>
              <button type="submit" class="btn btn-sm gs-btn-outline" id="gsQjAddPtBtn">+ Oynayış Kaydı Ekle</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>`;

    document.body.insertAdjacentHTML("beforeend", html);
    bindModalEvents();
  }

  function applyModalLanguage() {
    const en = isEn();
    const gTitle = activeGame ? activeGame.title : "GameShelf";
    document.getElementById("gsQjHeading").textContent = en
      ? `${gTitle} — Journal & Review`
      : `${gTitle} — Günlük & İnceleme`;
    document.getElementById("gsQjSubheading").textContent = en
      ? "Manage collection status, playthrough history, rating, and review in one place."
      : "Koleksiyon durumunu, oynayış geçmişini, puanını ve incelemeni tek yerden yönet.";
    document.getElementById("gsQjCloseLabel").textContent = en ? "Close" : "Kapat";
    document.getElementById("gsQjRateTitle").textContent = en ? "Rate and Write Review" : "Puanla ve İnceleme Yaz";
    document.getElementById("gsQjRateHint").textContent = en
      ? "You can also rate or post a written review without adding to your collection."
      : "Koleksiyonuna eklemeden de puan verebilir veya yazılı inceleme paylaşabilirsin.";
    document.getElementById("gsQjReviewTitle").placeholder = en ? "Review title (optional)" : "İnceleme başlığı (isteğe bağlı)";
    document.getElementById("gsQjReviewContent").placeholder = en ? "Your thoughts about the game (optional)..." : "Oyun hakkındaki düşüncelerin (isteğe bağlı)...";
    document.getElementById("gsQjJournalTitle").textContent = en ? "My Game Journal & Playthrough History" : "Oyun Günlüğüm & Oynayış Geçmişi";
    document.getElementById("gsQjStatusLabel").textContent = en ? "Status" : "Durum";
    document.getElementById("gsQjVisLabel").textContent = en ? "Profile Visibility" : "Profil Görünürlüğü";
    document.getElementById("gsQjVisPublic").textContent = en ? "Public" : "Herkese Açık";
    document.getElementById("gsQjVisPrivate").textContent = en ? "Private (Only Me)" : "Gizli (Sadece Ben)";
    document.getElementById("gsQjNotesLabel").textContent = en ? "Personal Notes (optional)" : "Kişisel Notlar (isteğe bağlı)";
    document.getElementById("gsQjNotes").placeholder = en ? "Your short note..." : "Kısa notun...";
    document.getElementById("gsQjSaveJournalBtn").textContent = en ? "Save Journal" : "Günlüğü Kaydet";
    document.getElementById("gsQjPtHeading").textContent = en ? "Playthrough History" : "Oynayış Geçmişi (Playthroughs)";
    document.getElementById("gsQjPtHours").placeholder = en ? "Duration (hours)" : "Süre (saat)";
    document.getElementById("gsQjPtNotes").placeholder = en ? "Playthrough note..." : "Oynayış notu...";
    document.getElementById("gsQjAddPtBtn").textContent = en ? "+ Add Playthrough Entry" : "+ Oynayış Kaydı Ekle";
    document.getElementById("gsQjClearRatingBtn").textContent = en ? "Clear" : "Temizle";
  }

  function renderStars(score) {
    const picker = document.getElementById("gsQjStarPicker");
    if (!picker) return;
    let html = "";
    for (let i = 1; i <= 5; i++) {
      let iconClass = "far fa-star";
      let stateClass = "";
      if (score !== null && score >= i) {
        iconClass = "fas fa-star";
        stateClass = "full";
      } else if (score !== null && score >= i - 0.5) {
        iconClass = "fas fa-star-half-alt";
        stateClass = "half";
      }
      html += `<span class="gs-star-slot ${stateClass}" data-qj-star="${i}"><i class="${iconClass}"></i></span>`;
    }
    picker.innerHTML = html;
  }

  async function refreshModalState() {
    if (!activeGameId || !window.GameShelfService) return;
    const en = isEn();

    const [summary, entry, reviews] = await Promise.all([
      GameShelfService.getRatingSummary(activeGameId),
      GameShelfService.getCollectionEntry(activeGameId),
      GameShelfService.getReviews(activeGameId, "newest")
    ]);

    renderStars(summary.userScore);
    const clearBtn = document.getElementById("gsQjClearRatingBtn");
    if (clearBtn) clearBtn.style.display = summary.userScore !== null ? "inline-block" : "none";

    // Review form state
    const ownRev = reviews.find((r) => r.isOwn);
    const titleInp = document.getElementById("gsQjReviewTitle");
    const contentInp = document.getElementById("gsQjReviewContent");
    const submitRevBtn = document.getElementById("gsQjSubmitReviewBtn");
    if (ownRev) {
      if (!titleInp.value) titleInp.value = ownRev.title || "";
      if (!contentInp.value) contentInp.value = ownRev.content || "";
      submitRevBtn.innerHTML = `<i class="fa fa-sync-alt me-1"></i>${en ? "Update Review" : "İncelemeyi Güncelle"}`;
    } else {
      submitRevBtn.innerHTML = `<i class="fa fa-paper-plane me-1"></i>${en ? "Publish Review" : "İncelemeyi Yayınla"}`;
    }

    // Collection & playthroughs state
    const removeBtn = document.getElementById("gsQjRemoveBtn");
    const ptList = document.getElementById("gsQjPlaythroughList");
    const totalBadge = document.getElementById("gsQjPlaytimeSummary");

    if (!entry) {
      document.getElementById("gsQjStatus").value = "backlog";
      document.getElementById("gsQjVisibility").value = "public";
      document.getElementById("gsQjNotes").value = "";
      removeBtn.style.display = "none";
      totalBadge.style.display = "none";
      ptList.innerHTML = `<div class="small text-secondary">${en ? "No playthrough entries yet." : "Henüz oynayış kaydı bulunmuyor."}</div>`;
      return;
    }

    document.getElementById("gsQjStatus").value = entry.status;
    document.getElementById("gsQjVisibility").value = entry.visibility;
    document.getElementById("gsQjNotes").value = entry.notes || "";
    removeBtn.style.display = "inline-block";

    if (entry.totalKnownHours !== null) {
      totalBadge.style.display = "inline-block";
      totalBadge.textContent = en ? `Known Total: ${entry.totalKnownHours}h` : `Bilinen Toplam: ${entry.totalKnownHours} sa`;
    } else {
      totalBadge.style.display = "none";
    }

    if (!entry.playthroughs.length) {
      ptList.innerHTML = `<div class="small text-secondary">${en ? "No playthrough entries yet." : "Kayıtlı oynayış yok."}</div>`;
    } else {
      ptList.innerHTML = entry.playthroughs.map((pt, i) => {
        const metaParts = [];
        if (pt.startedAt || pt.completedAt) {
          metaParts.push([pt.startedAt, pt.completedAt].filter(Boolean).join(" → "));
        }
        if (pt.playtime !== null) {
          metaParts.push(en ? `${pt.playtime} hrs` : `${pt.playtime} saat`);
        }
        return `
          <div class="gs-playthrough-row d-flex justify-content-between align-items-start gap-2">
            <div>
              <div class="fw-semibold small">${en ? `Playthrough #${i + 1}` : `${i + 1}. Oynayış`}</div>
              ${metaParts.length ? `<div class="text-secondary" style="font-size:0.76rem;">${metaParts.join(" • ")}</div>` : ""}
              ${pt.notes ? `<div class="small mt-1">${escapeHtml(pt.notes)}</div>` : ""}
            </div>
            <button type="button" class="btn btn-sm text-secondary p-0" data-qj-del-pt="${pt.id}" title="${en ? "Delete" : "Sil"}"><i class="fa fa-times"></i></button>
          </div>
        `;
      }).join("");
    }
  }

  function closeModal() {
    const overlay = document.getElementById("gsQuickJournalOverlay");
    const backdrop = document.getElementById("gsQuickJournalBackdrop");
    if (overlay) {
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
    }
    if (backdrop) backdrop.classList.remove("active");
  }

  async function notifyUpdated() {
    if (typeof onUpdatedCallback === "function") {
      try {
        await onUpdatedCallback(activeGameId);
      } catch (_) {}
    }
  }

  function bindModalEvents() {
    const backdrop = document.getElementById("gsQuickJournalBackdrop");
    const closeBtn = document.getElementById("gsQjCloseBtn");
    const starPicker = document.getElementById("gsQjStarPicker");
    const clearRatingBtn = document.getElementById("gsQjClearRatingBtn");

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const ov = document.getElementById("gsQuickJournalOverlay");
        if (ov && ov.classList.contains("active")) closeModal();
      }
    });

    starPicker.addEventListener("click", async (e) => {
      const slot = e.target.closest("[data-qj-star]");
      if (!slot || !activeGameId) return;
      const rect = slot.getBoundingClientRect();
      const isLeftHalf = e.clientX - rect.left < rect.width / 2;
      const starNum = Number(slot.dataset.qjStar);
      const chosenScore = isLeftHalf ? starNum - 0.5 : starNum;
      await GameShelfService.setUserRating(activeGameId, chosenScore);
      await refreshModalState();
      await notifyUpdated();
    });

    clearRatingBtn.addEventListener("click", async () => {
      if (!activeGameId) return;
      await GameShelfService.setUserRating(activeGameId, null);
      await refreshModalState();
      await notifyUpdated();
    });

    document.getElementById("gsQjReviewForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeGameId) return;
      const title = document.getElementById("gsQjReviewTitle").value;
      const content = document.getElementById("gsQjReviewContent").value;
      const summary = await GameShelfService.getRatingSummary(activeGameId);
      if (!title.trim() && !content.trim() && summary.userScore === null) {
        alert(isEn() ? "Please select a rating or write a review." : "Lütfen en azından bir puan seçin veya inceleme yazın.");
        return;
      }
      await GameShelfService.createReview(activeGameId, {
        title,
        content,
        rating: summary.userScore
      });
      await refreshModalState();
      await notifyUpdated();
      closeModal();
    });

    document.getElementById("gsQjCollectionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeGameId) return;
      const current = await GameShelfService.getCollectionEntry(activeGameId);
      await GameShelfService.saveCollectionEntry(activeGameId, {
        status: document.getElementById("gsQjStatus").value,
        visibility: document.getElementById("gsQjVisibility").value,
        notes: document.getElementById("gsQjNotes").value,
        favorite: current ? current.favorite : false
      });
      await refreshModalState();
      await notifyUpdated();
      closeModal();
    });

    document.getElementById("gsQjRemoveBtn").addEventListener("click", async () => {
      if (!activeGameId) return;
      await GameShelfService.removeCollectionEntry(activeGameId);
      document.getElementById("gsQjNotes").value = "";
      await refreshModalState();
      await notifyUpdated();
      closeModal();
    });

    document.getElementById("gsQjPlaythroughForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeGameId) return;
      await GameShelfService.addPlaythrough(activeGameId, {
        startedAt: document.getElementById("gsQjPtStart").value,
        completedAt: document.getElementById("gsQjPtEnd").value,
        playtime: document.getElementById("gsQjPtHours").value,
        notes: document.getElementById("gsQjPtNotes").value
      });
      e.target.reset();
      await refreshModalState();
      await notifyUpdated();
    });

    document.getElementById("gsQjPlaythroughList").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-qj-del-pt]");
      if (!btn || !activeGameId) return;
      await GameShelfService.deletePlaythrough(activeGameId, btn.dataset.qjDelPt);
      await refreshModalState();
      await notifyUpdated();
    });
  }

  async function open(gameId, options = {}) {
    ensureMarkup();
    activeGameId = Number(gameId);
    onUpdatedCallback = options.onSaved || null;

    document.getElementById("gsQjReviewTitle").value = "";
    document.getElementById("gsQjReviewContent").value = "";

    if (window.GameShelfService) {
      const all = await GameShelfService.getAllGames();
      activeGame = all.find((g) => Number(g.id) === activeGameId) || null;
    }

    applyModalLanguage();
    await refreshModalState();

    const overlay = document.getElementById("gsQuickJournalOverlay");
    const backdrop = document.getElementById("gsQuickJournalBackdrop");
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    backdrop.classList.add("active");
  }

  window.GameShelfJournalModal = {
    open,
    close: closeModal
  };
})();
