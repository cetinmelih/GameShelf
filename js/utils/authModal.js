/**
 * GameShelf Client-Side Auth UI (User & Admin Demo Accounts, Role-Based Admin Visibility)
 */
(function () {
  const AUTH_KEY = "gs_demo_user";

  const DENEK_USER = {
    displayName: "user",
    username: "user",
    email: "user@gameshelf.io",
    password: "user",
    platform: "PC / Steam",
    role: "user"
  };

  const DENEK_ADMIN = {
    displayName: "Admin",
    username: "admin",
    email: "admin@gameshelf.io",
    password: "admin",
    platform: "Web Yönetim",
    role: "admin"
  };

  function checkBanStatus(userObj) {
    if (!userObj) return null;
    if (isAdminUser(userObj)) return null;
    if (window.GameShelfService && typeof window.GameShelfService.isAccountBanned === "function") {
      return window.GameShelfService.isAccountBanned(userObj);
    }
    try {
      const raw = localStorage.getItem("gs_v1_banned_users");
      const list = raw ? JSON.parse(raw) : [];
      const uname = String(userObj.username || "").trim().toLowerCase().replace(/^@/, "");
      const email = String(userObj.email || "").trim().toLowerCase();
      return list.find((b) =>
        (uname && String(b.username || "").toLowerCase() === uname) ||
        (email && String(b.email || "").toLowerCase() === email)
      ) || null;
    } catch (_) {
      return null;
    }
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && checkBanStatus(parsed)) {
        localStorage.removeItem(AUTH_KEY);
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function isAdminUser(user) {
    const u = user || getStoredUser();
    return Boolean(u && (u.role === "admin" || String(u.username || "").toLowerCase() === "admin"));
  }

  function setStoredUser(user) {
    try {
      if (user) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch (_) {}
    syncNavbarAuthState();
    applyAdminRoleVisibility();
  }

  function applyAdminRoleVisibility() {
    const adminActive = isAdminUser();

    // Hide/show all admin-only links & controls across all pages
    document.querySelectorAll('[data-admin-only], a[href^="admin.html"]').forEach((el) => {
      const navItem = el.closest("li.nav-item");
      const target = navItem || el;
      if (adminActive) {
        target.classList.remove("d-none");
        target.removeAttribute("hidden");
      } else {
        target.classList.add("d-none");
      }
    });

    // Guard admin.html content when not logged in as admin
    const isAdminPage = window.location.pathname.endsWith("admin.html");
    if (isAdminPage) {
      const mainEl = document.getElementById("gsMainContent");
      let guardEl = document.getElementById("gsAdminAccessGuard");
      const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";

      if (!adminActive) {
        if (mainEl) mainEl.classList.add("d-none");
        if (!guardEl && mainEl && mainEl.parentNode) {
          guardEl = document.createElement("section");
          guardEl.id = "gsAdminAccessGuard";
          guardEl.className = "container py-5";
          guardEl.innerHTML = `
            <div class="gs-card mx-auto text-center py-5 px-4" style="max-width: 520px;">
              <div class="gs-auth-badge-icon mx-auto mb-3" style="width:52px;height:52px;font-size:1.3rem;">
                <i class="fa fa-shield-alt"></i>
              </div>
              <h1 class="h4 fw-bold text-white mb-2">${isEn ? "Admin Access Required" : "Yönetici Yetkisi Gerekli"}</h1>
              <p class="small text-secondary mb-4">
                ${isEn
                  ? "This control panel is restricted to the administrator account. Standard user accounts cannot view or modify admin controls."
                  : "Bu yönetim paneli yalnızca yönetici (admin) hesabına açıktır. Normal kullanıcı hesaplarında yönetici kontrolleri gizlidir."}
              </p>
              <div class="d-flex justify-content-center gap-2 flex-wrap">
                <button type="button" class="btn btn-sm gs-btn-primary rounded-pill px-4" data-open-auth="login">
                  <i class="fa fa-sign-in-alt me-1"></i>${isEn ? "Sign In as Admin" : "Admin Hesabıyla Giriş Yap"}
                </button>
                <a href="index.html" class="btn btn-sm gs-btn-outline rounded-pill px-3">
                  ${isEn ? "Back to Home" : "Ana Sayfaya Dön"}
                </a>
              </div>
            </div>`;
          mainEl.parentNode.insertBefore(guardEl, mainEl);
        } else if (guardEl) {
          guardEl.classList.remove("d-none");
        }
      } else {
        if (mainEl) mainEl.classList.remove("d-none");
        if (guardEl) guardEl.classList.add("d-none");
      }
    }
  }

  function ensureModalMarkup() {
    if (document.getElementById("gsAuthModal")) return;

    const modalHtml = `
<div class="modal fade" id="gsAuthModal" tabindex="-1" aria-labelledby="gsAuthModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content gs-auth-modal-content">
      <div class="modal-header border-secondary border-opacity-25 pb-2">
        <div class="d-flex align-items-center gap-2">
          <span class="gs-auth-badge-icon"><i class="fa fa-gamepad"></i></span>
          <div>
            <h5 class="modal-title text-white fw-bold mb-0" id="gsAuthModalLabel">GameShelf Hesabı</h5>
            <div class="text-secondary" style="font-size:0.76rem;">Oyun rafını, listelerini ve incelemelerini senkronize et</div>
          </div>
        </div>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Kapat"></button>
      </div>

      <div class="modal-body pt-3">
        <!-- Sekme Geçişi -->
        <div class="gs-auth-tabs mb-3" role="tablist">
          <button type="button" class="gs-auth-tab active" id="gsTabLoginBtn" data-auth-tab="login" role="tab" aria-selected="true">
            <i class="fa fa-sign-in-alt me-1"></i> Giriş Yap
          </button>
          <button type="button" class="gs-auth-tab" id="gsTabRegisterBtn" data-auth-tab="register" role="tab" aria-selected="false">
            <i class="fa fa-user-plus me-1"></i> Kayıt Ol
          </button>
        </div>

        <div id="gsAuthAlert" class="alert py-2 px-3 small d-none" role="alert"></div>

        <!-- GİRİŞ YAP FORMU -->
        <form id="gsLoginForm" novalidate>
          <!-- Sunum İçin Hazır Denek Hesaplar (Normal Kullanıcı + Admin) -->
          <div class="p-2.5 mb-3 rounded-3 border border-info border-opacity-25" style="background: rgba(79, 209, 255, 0.06);">
            <div class="text-info fw-semibold mb-2" style="font-size:0.75rem;">
              <i class="fa fa-flask me-1"></i>Sunum Denek Hesapları
            </div>
            <div class="d-flex flex-column gap-2">
              <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                <div style="font-size:0.74rem;" class="text-secondary">
                  <span class="badge bg-dark border border-secondary border-opacity-25 text-light me-1">Kullanıcı</span>
                  <code>user</code> / <code>user</code>
                </div>
                <button type="button" class="btn btn-sm gs-btn-outline rounded-pill px-2.5 py-0.5" style="font-size:0.72rem;" id="gsInstantUserLoginBtn">
                  <i class="fa fa-user me-1"></i>User Girişi
                </button>
              </div>
              <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap pt-1 border-top border-secondary border-opacity-15">
                <div style="font-size:0.74rem;" class="text-secondary">
                  <span class="badge bg-dark border border-warning border-opacity-50 text-warning me-1">Admin</span>
                  <code>admin</code> / <code>admin</code>
                </div>
                <button type="button" class="btn btn-sm gs-btn-outline rounded-pill px-2.5 py-0.5" style="font-size:0.72rem;" id="gsInstantAdminLoginBtn">
                  <i class="fa fa-shield-alt me-1"></i>Admin Girişi
                </button>
              </div>
            </div>
          </div>

          <div class="mb-3">
            <label for="gsLoginIdentity" class="form-label text-light small mb-1">Kullanıcı Adı veya E-posta</label>
            <div class="input-group input-group-sm">
              <span class="input-group-text gs-auth-input-icon"><i class="fa fa-user"></i></span>
              <input type="text" class="form-control gs-auth-input" id="gsLoginIdentity" placeholder="user veya admin" required />
            </div>
          </div>

          <div class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <label for="gsLoginPassword" class="form-label text-light small mb-0">Şifre</label>
            </div>
            <div class="input-group input-group-sm">
              <span class="input-group-text gs-auth-input-icon"><i class="fa fa-lock"></i></span>
              <input type="password" class="form-control gs-auth-input" id="gsLoginPassword" placeholder="••••••••" required />
              <button class="btn gs-auth-input-icon" type="button" data-toggle-pass="gsLoginPassword" aria-label="Şifreyi Göster">
                <i class="fa fa-eye"></i>
              </button>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="form-check">
              <input class="form-check-input" type="checkbox" id="gsRememberMe" checked />
              <label class="form-check-label text-secondary small" for="gsRememberMe">Oturumu açık tut</label>
            </div>
          </div>

          <button type="submit" class="btn gs-btn-primary w-100 rounded-pill fw-semibold py-2">
            <i class="fa fa-sign-in-alt me-1"></i> Giriş Yap
          </button>
        </form>

        <!-- KAYIT OL FORMU -->
        <form id="gsRegisterForm" class="d-none" novalidate>
          <div class="row g-2 mb-2">
            <div class="col-sm-6">
              <label for="gsRegUsername" class="form-label text-light small mb-1">Kullanıcı Adı</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text gs-auth-input-icon">@</span>
                <input type="text" class="form-control gs-auth-input" id="gsRegUsername" placeholder="oyuncu_adi" minlength="3" required />
              </div>
            </div>
            <div class="col-sm-6">
              <label for="gsRegPlatform" class="form-label text-light small mb-1">Ana Platform</label>
              <select class="form-select form-select-sm gs-auth-input" id="gsRegPlatform">
                <option value="PC / Steam">PC / Steam</option>
                <option value="PlayStation 5">PlayStation 5</option>
                <option value="Xbox Series X|S">Xbox Series X|S</option>
                <option value="Nintendo Switch">Nintendo Switch</option>
              </select>
            </div>
          </div>

          <div class="mb-2">
            <label for="gsRegEmail" class="form-label text-light small mb-1">E-posta Adresi</label>
            <div class="input-group input-group-sm">
              <span class="input-group-text gs-auth-input-icon"><i class="fa fa-envelope"></i></span>
              <input type="email" class="form-control gs-auth-input" id="gsRegEmail" placeholder="ad@ornek.com" required />
            </div>
          </div>

          <div class="row g-2 mb-2">
            <div class="col-sm-6">
              <label for="gsRegPassword" class="form-label text-light small mb-1">Şifre</label>
              <div class="input-group input-group-sm">
                <input type="password" class="form-control gs-auth-input" id="gsRegPassword" placeholder="En az 6 karakter" minlength="6" required />
                <button class="btn gs-auth-input-icon" type="button" data-toggle-pass="gsRegPassword" aria-label="Şifreyi Göster">
                  <i class="fa fa-eye"></i>
                </button>
              </div>
            </div>
            <div class="col-sm-6">
              <label for="gsRegPasswordConfirm" class="form-label text-light small mb-1">Şifre Tekrar</label>
              <input type="password" class="form-control form-control-sm gs-auth-input" id="gsRegPasswordConfirm" placeholder="Şifreyi doğrula" minlength="6" required />
            </div>
          </div>

          <div class="gs-pass-strength mb-2" aria-hidden="true">
            <div class="gs-pass-strength-bar" id="gsPassStrengthBar"></div>
          </div>

          <div class="form-check mb-3">
            <input class="form-check-input" type="checkbox" id="gsRegTerms" checked required />
            <label class="form-check-label text-secondary small" for="gsRegTerms">
              Topluluk kurallarını ve kişisel oyun günlüğü şartlarını kabul ediyorum.
            </label>
          </div>

          <button type="submit" class="btn gs-btn-primary w-100 rounded-pill fw-semibold py-2">
            <i class="fa fa-user-plus me-1"></i> Hesap Oluştur
          </button>
        </form>
      </div>
    </div>
  </div>
</div>`;
    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  function showAlert(msg, type) {
    const box = document.getElementById("gsAuthAlert");
    if (!box) return;
    box.className = `alert alert-${type} py-2 px-3 small`;
    box.textContent = msg;
    box.classList.remove("d-none");
  }

  function hideAlert() {
    const box = document.getElementById("gsAuthAlert");
    if (box) box.classList.add("d-none");
  }

  function switchAuthTab(mode) {
    hideAlert();
    const loginForm = document.getElementById("gsLoginForm");
    const regForm = document.getElementById("gsRegisterForm");
    const loginBtn = document.getElementById("gsTabLoginBtn");
    const regBtn = document.getElementById("gsTabRegisterBtn");
    if (!loginForm || !regForm) return;

    const isReg = mode === "register";
    loginForm.classList.toggle("d-none", isReg);
    regForm.classList.toggle("d-none", !isReg);
    loginBtn.classList.toggle("active", !isReg);
    regBtn.classList.toggle("active", isReg);
    loginBtn.setAttribute("aria-selected", String(!isReg));
    regBtn.setAttribute("aria-selected", String(isReg));
  }

  function openAuthModal(mode) {
    ensureModalMarkup();
    switchAuthTab(mode || "login");
    const modalEl = document.getElementById("gsAuthModal");
    if (modalEl && window.GameShelfI18n) {
      window.GameShelfI18n.applyTranslations(window.GameShelfI18n.getLang(), modalEl);
    }
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  function syncNavbarAuthState() {
    const slot = document.getElementById("gsNavAuthSlot");
    if (!slot) return;
    const user = getStoredUser();
    const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
    const isProfilePage = window.location.pathname.endsWith("profile.html");

    if (user && user.username) {
      const cleanHandle = String(user.username).replace(/^@/, "");
      const adminFlag = isAdminUser(user);
      slot.innerHTML = `
        <div class="d-inline-flex align-items-center gap-1">
          <a href="profile.html" class="btn btn-sm gs-btn-primary rounded-pill px-2.5 d-inline-flex align-items-center gap-1${isProfilePage ? " active" : ""}">
            <i class="fa ${adminFlag ? "fa-shield-alt" : "fa-user"}"></i>
            <span>${isEn ? "Profile" : "Profil"} (@${cleanHandle})</span>
          </a>
          <div class="dropdown">
            <button type="button" class="btn btn-sm gs-btn-outline rounded-pill px-2 dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" aria-label="${isEn ? "Account Menu" : "Hesap Menüsü"}"></button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li class="dropdown-header-label">${user.displayName || cleanHandle} • ${user.platform || "PC / Steam"}</li>
              <li><a class="dropdown-item" href="profile.html?tab=overview"><i class="fa fa-user"></i> ${isEn ? "My Profile" : "Profilim"}</a></li>
              <li><a class="dropdown-item" href="profile.html?tab=games"><i class="fa fa-th"></i> ${isEn ? "Game Shelf" : "Oyun Rafı"}</a></li>
              <li><a class="dropdown-item" href="profile.html?tab=journal"><i class="fa fa-book-open"></i> ${isEn ? "Journal History" : "Günlük Geçmişi"}</a></li>
              <li><a class="dropdown-item" href="profile.html?tab=reviews"><i class="fa fa-star"></i> ${isEn ? "Reviews" : "İncelemeler"}</a></li>
              ${adminFlag ? `<li><a class="dropdown-item text-warning" href="admin.html"><i class="fa fa-sliders"></i> ${isEn ? "Admin Panel" : "Admin Paneli"}</a></li>` : ""}
              <li><hr class="dropdown-divider border-secondary border-opacity-25 my-1" /></li>
              <li><button type="button" class="dropdown-item text-danger" id="gsLogoutActionBtn"><i class="fa fa-sign-out-alt"></i> ${isEn ? "Sign Out" : "Çıkış Yap"}</button></li>
            </ul>
          </div>
        </div>`;
      const outBtn = document.getElementById("gsLogoutActionBtn");
      if (outBtn) {
        outBtn.addEventListener("click", () => {
          setStoredUser(null);
          if (isProfilePage) window.location.reload();
        });
      }
    } else {
      slot.innerHTML = `
        <div class="d-inline-flex align-items-center gap-1 flex-wrap">
          <button type="button" class="btn btn-sm gs-btn-outline rounded-pill px-2.5" data-open-auth="login">
            <i class="fa fa-sign-in-alt me-1"></i>${isEn ? "Sign In" : "Giriş Yap"}
          </button>
          <button type="button" class="btn btn-sm gs-btn-primary rounded-pill px-2.5" data-open-auth="register">
            <i class="fa fa-user-plus me-1"></i>${isEn ? "Sign Up" : "Kayıt Ol"}
          </button>
        </div>`;
    }
  }

  function completeLoginAndClose(userObj, msg) {
    const banInfo = checkBanStatus(userObj);
    if (banInfo) {
      const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
      showAlert(
        isEn
          ? `This account has been banned by an administrator. Reason: ${banInfo.reason || "Policy violation"}`
          : `Bu hesap yönetici tarafından banlanmıştır. Sebep: ${banInfo.reason || "Topluluk kuralları ihlali"}`,
        "danger"
      );
      return;
    }
    setStoredUser(userObj);
    showAlert(msg, "success");
    setTimeout(() => {
      const modalEl = document.getElementById("gsAuthModal");
      if (modalEl && window.bootstrap && window.bootstrap.Modal) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      }
      if (window.location.pathname.endsWith("profile.html")) {
        window.location.reload();
      }
    }, 550);
  }

  function bindEvents() {
    ensureModalMarkup();
    syncNavbarAuthState();
    applyAdminRoleVisibility();

    document.addEventListener("click", (e) => {
      const openTrigger = e.target.closest("[data-open-auth]");
      if (openTrigger) {
        e.preventDefault();
        openAuthModal(openTrigger.getAttribute("data-open-auth"));
        return;
      }

      const tabTrigger = e.target.closest("[data-auth-tab]");
      if (tabTrigger) {
        switchAuthTab(tabTrigger.getAttribute("data-auth-tab"));
        return;
      }

      const passToggle = e.target.closest("[data-toggle-pass]");
      if (passToggle) {
        const targetId = passToggle.getAttribute("data-toggle-pass");
        const inp = document.getElementById(targetId);
        if (inp) {
          inp.type = inp.type === "password" ? "text" : "password";
          const ic = passToggle.querySelector("i");
          if (ic) ic.className = inp.type === "password" ? "fa fa-eye" : "fa fa-eye-slash";
        }
      }
    });

    const instantUserBtn = document.getElementById("gsInstantUserLoginBtn");
    if (instantUserBtn) {
      instantUserBtn.addEventListener("click", () => {
        const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
        document.getElementById("gsLoginIdentity").value = DENEK_USER.username;
        document.getElementById("gsLoginPassword").value = DENEK_USER.password;
        completeLoginAndClose(
          { ...DENEK_USER },
          isEn ? "Signed in as @user!" : "@user hesabıyla giriş yapıldı!"
        );
      });
    }

    const instantAdminBtn = document.getElementById("gsInstantAdminLoginBtn");
    if (instantAdminBtn) {
      instantAdminBtn.addEventListener("click", () => {
        const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
        document.getElementById("gsLoginIdentity").value = DENEK_ADMIN.username;
        document.getElementById("gsLoginPassword").value = DENEK_ADMIN.password;
        completeLoginAndClose(
          { ...DENEK_ADMIN },
          isEn ? "Signed in as Administrator (@admin)!" : "Yönetici (@admin) hesabıyla giriş yapıldı!"
        );
      });
    }

    const regPass = document.getElementById("gsRegPassword");
    const strengthBar = document.getElementById("gsPassStrengthBar");
    if (regPass && strengthBar) {
      regPass.addEventListener("input", () => {
        const val = regPass.value || "";
        let score = 0;
        if (val.length >= 6) score += 35;
        if (/[A-Z]/.test(val) || /[0-9]/.test(val)) score += 35;
        if (/[^A-Za-z0-9]/.test(val) || val.length >= 10) score += 30;
        strengthBar.style.width = Math.min(100, score) + "%";
        strengthBar.style.background = score < 40 ? "#ef4444" : score < 75 ? "#f59e0b" : "#22c55e";
      });
    }

    const loginForm = document.getElementById("gsLoginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
        const idVal = (document.getElementById("gsLoginIdentity").value || "").trim();
        const passVal = (document.getElementById("gsLoginPassword").value || "").trim();
        if (!idVal || !passVal) {
          showAlert(isEn ? "Please fill in your username/email and password." : "Lütfen kullanıcı adı/e-posta ve şifre alanlarını doldurun.", "warning");
          return;
        }

        const lowerId = idVal.toLowerCase();
        // Admin credential check: username 'admin' or 'admin@gameshelf.io', password must be 'admin'
        if (lowerId === "admin" || lowerId === "admin@gameshelf.io") {
          if (passVal !== DENEK_ADMIN.password) {
            showAlert(isEn ? "Invalid password for admin account." : "Admin hesabı için şifre hatalı.", "danger");
            return;
          }
          completeLoginAndClose(
            { ...DENEK_ADMIN },
            isEn ? "Signed in as Administrator (@admin)!" : "Yönetici (@admin) hesabıyla giriş yapıldı!"
          );
          return;
        }

        const isUserDemo = lowerId === DENEK_USER.username || lowerId === DENEK_USER.email;
        const uname = isUserDemo ? DENEK_USER.username : (idVal.includes("@") ? idVal.split("@")[0] : idVal);
        completeLoginAndClose(
          { displayName: uname, username: uname, email: idVal, platform: "PC / Steam", role: "user" },
          isEn ? `Welcome back, @${uname}!` : `Tekrar hoş geldin, @${uname}!`
        );
      });
    }

    const regForm = document.getElementById("gsRegisterForm");
    if (regForm) {
      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const isEn = (localStorage.getItem("gs_ui_lang") || "tr") === "en";
        const uname = (document.getElementById("gsRegUsername").value || "").trim().replace(/^@/, "");
        const email = (document.getElementById("gsRegEmail").value || "").trim();
        const pass = (document.getElementById("gsRegPassword").value || "").trim();
        const confirm = (document.getElementById("gsRegPasswordConfirm").value || "").trim();
        const platform = document.getElementById("gsRegPlatform").value;
        const terms = document.getElementById("gsRegTerms").checked;

        if (uname.toLowerCase() === "admin") {
          showAlert(isEn ? "The username 'admin' is reserved." : "'admin' kullanıcı adı sistem yöneticisine ayrılmıştır.", "warning");
          return;
        }
        if (uname.length < 3 || !email.includes("@")) {
          showAlert(isEn ? "Enter a valid username (min 3 chars) and email." : "Geçerli bir kullanıcı adı (en az 3 karakter) ve e-posta girin.", "warning");
          return;
        }
        if (pass.length < 6 || pass !== confirm) {
          showAlert(isEn ? "Passwords must be at least 6 characters and match." : "Şifre en az 6 karakter olmalı ve eşleşmelidir.", "warning");
          return;
        }
        if (!terms) {
          showAlert(isEn ? "Please accept the community terms." : "Lütfen topluluk kurallarını onaylayın.", "warning");
          return;
        }

        completeLoginAndClose(
          { displayName: uname, username: uname, email, platform, role: "user" },
          isEn ? `Account created! Welcome @${uname}.` : `Hesabın oluşturuldu! Hoş geldin @${uname}.`
        );
      });
    }

    window.addEventListener("storage", () => {
      syncNavbarAuthState();
      applyAdminRoleVisibility();
    });
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          syncNavbarAuthState();
          applyAdminRoleVisibility();
        }, 30);
      });
    });
  }

  window.GameShelfAuth = {
    open: openAuthModal,
    isAdmin: isAdminUser,
    demoUser: DENEK_USER,
    demoAdmin: DENEK_ADMIN
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindEvents);
  } else {
    bindEvents();
  }
})();
