(function () {
  const cfg = window.AUTH_CONFIG || {};
  const sessionKey = cfg.sessionKey || "pwm:auth:ok";
  const roleKey = cfg.roleKey || "pwm:auth:role";
  const localUsersKey = cfg.localUsersKey || "pwm:auth:users";
  const roleOverridesKey = cfg.roleOverridesKey || "pwm:auth:roleOverrides";
  const disabledUsersKey = cfg.disabledUsersKey || "pwm:auth:disabledUsers";
  const redirectOnSuccess = cfg.redirectOnSuccess || "index.html";
  const users = Array.isArray(cfg.users) ? cfg.users : [];

  const toHex = (buffer) => Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const sha256 = async (value) => {
    const data = new TextEncoder().encode(String(value || ""));
    const digest = await crypto.subtle.digest("SHA-256", data);
    return toHex(digest);
  };

  const normalizeHash = (value) => String(value || "").trim().toLowerCase();

  const loadLocalUsers = () => {
    try {
      const raw = localStorage.getItem(localUsersKey);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((entry) => entry && typeof entry === "object") : [];
    } catch (error) {
      return [];
    }
  };

  const loadRoleOverrides = () => {
    try {
      const raw = localStorage.getItem(roleOverridesKey);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  };

  const loadDisabledUsers = () => {
    try {
      const raw = localStorage.getItem(disabledUsersKey);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  };

  const isAuthenticated = () => sessionStorage.getItem(sessionKey) === "1";
  const setAuthenticated = (role) => {
    sessionStorage.setItem(sessionKey, "1");
    sessionStorage.setItem(roleKey, String(role || "Admin"));
  };

  const clearAuthenticated = () => {
    sessionStorage.removeItem(sessionKey);
    sessionStorage.removeItem(roleKey);
  };

  const form = document.getElementById("loginForm");
  const userInput = document.getElementById("loginUser");
  const passInput = document.getElementById("loginPassword");
  const msg = document.getElementById("loginMsg");
  const loginOverlay = document.getElementById("loginOverlay");
  const getLanguage = () => localStorage.getItem("pwmanagerLanguage") === "tr" ? "tr" : "de";
  const loginText = {
    de: {
      missing: "Bitte User und Passwort eingeben.",
      invalid: "Ungültiger Benutzer oder Passwort.",
      failed: "Login fehlgeschlagen."
    },
    tr: {
      missing: "Lütfen kullanıcı adı ve şifre girin.",
      invalid: "Kullanıcı adı veya şifre hatalı.",
      failed: "Giriş başarısız."
    }
  };
  const authText = (key) => {
    const language = getLanguage();
    return (loginText[language] && loginText[language][key]) || loginText.de[key] || key;
  };

  const isInlineLoginPage = Boolean(form && loginOverlay);

  const showInlineApp = () => {
    document.body.classList.remove("auth-required");
    document.body.classList.add("is-authenticated");
    if (msg) {
      msg.textContent = "";
    }
  };

  const showInlineLogin = () => {
    document.body.classList.add("auth-required");
    document.body.classList.remove("is-authenticated");
  };

  window.AuthTools = { sha256 };
  window.PwAuth = {
    logout() {
      clearAuthenticated();
      if (isInlineLoginPage) {
        showInlineLogin();
      } else {
        window.location.href = "index.html";
      }
    }
  };

  if (!form || !userInput || !passInput || !msg) {
    return;
  }

  if (isInlineLoginPage) {
    if (isAuthenticated()) {
      showInlineApp();
    } else {
      showInlineLogin();
    }
  } else if (isAuthenticated()) {
    window.location.href = redirectOnSuccess;
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "";

    const usernameRaw = userInput.value.trim();
    const passwordRaw = passInput.value;

    if (!usernameRaw || !passwordRaw) {
      msg.textContent = authText("missing");
      return;
    }

    try {
      const userHash = normalizeHash(await sha256(usernameRaw));
      const passHash = normalizeHash(await sha256(passwordRaw));
      const roleOverrides = loadRoleOverrides();
      const disabledUsers = new Set(loadDisabledUsers().map((hash) => normalizeHash(hash)));
      const runtimeUsers = [...users, ...loadLocalUsers()]
        .map((entry) => {
          const hash = normalizeHash(entry.usernameHash);
          const overrideRole = roleOverrides[hash];
          return {
            ...entry,
            role: overrideRole === "Admin" || overrideRole === "User"
              ? overrideRole
              : (entry.role || "User")
          };
        })
        .filter((entry) => !disabledUsers.has(normalizeHash(entry.usernameHash)));

      const matchedUser = runtimeUsers.find((entry) =>
        normalizeHash(entry.usernameHash) === userHash
        && normalizeHash(entry.passwordHash) === passHash
      );

      if (!matchedUser) {
        msg.textContent = authText("invalid");
        return;
      }

      setAuthenticated(matchedUser.role || "Admin");

      if (isInlineLoginPage) {
        showInlineApp();
        userInput.value = "";
        passInput.value = "";
        return;
      }

      window.location.href = redirectOnSuccess;
    } catch (error) {
      msg.textContent = authText("failed");
    }
  });
})();
