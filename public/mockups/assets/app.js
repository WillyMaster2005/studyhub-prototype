/* StudyHUB — comportamiento compartido del prototipo */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Barra lateral ---------- */
  const sidebar = $("#sidebar");
  const sidebarBackdrop = $("#sidebar-backdrop");

  function setSidebar(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle("is-open", open);
    $$("[data-sidebar-toggle]").forEach((btn) => {
      btn.setAttribute("aria-expanded", String(open));
    });
    document.body.style.overflow = open ? "hidden" : "";
  }

  $$("[data-sidebar-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setSidebar(!sidebar.classList.contains("is-open"));
    });
  });

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", () => setSidebar(false));
  }

  /* ---------- Hojas laterales ---------- */
  const sheet = $(".sheet");
  const sheetBackdrop = $(".sheet-backdrop");

  function setSheet(open) {
    if (!sheet) return;
    sheet.classList.toggle("is-open", open);
    if (sheetBackdrop) sheetBackdrop.classList.toggle("is-open", open);
    if (open) {
      const first = sheet.querySelector("input, select, textarea, button");
      if (first) window.setTimeout(() => first.focus(), 60);
    }
    document.body.style.overflow = open ? "hidden" : "";
  }

  $$("[data-sheet-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const title = btn.getAttribute("data-sheet-title");
      const heading = sheet ? sheet.querySelector("[data-sheet-title-target]") : null;
      if (title && heading) heading.textContent = title;
      setSheet(true);
    });
  });

  $$("[data-sheet-close]").forEach((btn) => {
    btn.addEventListener("click", () => setSheet(false));
  });

  if (sheetBackdrop) {
    sheetBackdrop.addEventListener("click", () => setSheet(false));
  }

  if (window.location.hash === "#nueva-micrometa" && sheet) {
    window.setTimeout(() => setSheet(true), 120);
  }

  /* ---------- Diálogos ---------- */
  $$("[data-dialog-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = document.getElementById(btn.getAttribute("data-dialog-open"));
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    });
  });

  $$("[data-dialog-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = btn.closest("dialog");
      if (dialog) dialog.close();
    });
  });

  $$("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  /* ---------- Escape ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    setSidebar(false);
    setSheet(false);
    $$(".note-aside.is-open").forEach((el) => el.classList.remove("is-open"));
    $$(".note-list.is-open").forEach((el) => el.classList.remove("is-open"));
    $$(".note-list-backdrop, .note-aside-backdrop").forEach((el) => el.classList.remove("is-open"));
  });

  /* ---------- Cajones del cuaderno ---------- */
  const noteList = $(".note-list");
  const noteAside = $(".note-aside");
  const noteListBackdrop = $(".note-list-backdrop");
  const noteAsideBackdrop = $(".note-aside-backdrop");

  function setNotebookDrawer(which, open) {
    const target = which === "list" ? noteList : noteAside;
    const backdrop = which === "list" ? noteListBackdrop : noteAsideBackdrop;
    if (!target) return;
    target.classList.toggle("is-open", open);
    if (backdrop) backdrop.classList.toggle("is-open", open);
  }

  $$("[data-note-list-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => setNotebookDrawer("list", !noteList?.classList.contains("is-open")));
  });

  $$("[data-note-aside-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => setNotebookDrawer("aside", !noteAside?.classList.contains("is-open")));
  });

  noteListBackdrop?.addEventListener("click", () => setNotebookDrawer("list", false));
  noteAsideBackdrop?.addEventListener("click", () => setNotebookDrawer("aside", false));

  $$("[data-note-close]").forEach((btn) => {
    const target = btn.closest(".note-list, .note-aside");
    if (target === noteList) {
      btn.addEventListener("click", () => setNotebookDrawer("list", false));
    } else {
      btn.addEventListener("click", () => setNotebookDrawer("aside", false));
    }
  });

  /* ---------- Pestañas ---------- */
  $$("[data-tabs]").forEach((group) => {
    const tabs = $$('[role="tab"]', group);
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = tab.getAttribute("data-tab");
        tabs.forEach((t) => {
          const active = t === tab;
          t.setAttribute("aria-selected", String(active));
          t.setAttribute("tabindex", active ? "0" : "-1");
        });
        $$("[data-tab-panel]", group.parentElement || document).forEach((panel) => {
          panel.hidden = panel.getAttribute("data-tab-panel") !== name;
        });
      });
      tab.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(tab);
        if (event.key === "ArrowRight") {
          event.preventDefault();
          tabs[(index + 1) % tabs.length].focus();
          tabs[(index + 1) % tabs.length].click();
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          tabs[(index - 1 + tabs.length) % tabs.length].focus();
          tabs[(index - 1 + tabs.length) % tabs.length].click();
        }
      });
    });
  });

  /* ---------- Chips de filtro ---------- */
  $$("[data-filter-group]").forEach((group) => {
    const chips = $$("[data-filter]", group);
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        const value = chip.getAttribute("data-filter");
        const target = document.querySelector(group.getAttribute("data-filter-group"));
        if (!target) return;
        $$("[data-filter-value]", target).forEach((item) => {
          item.hidden = value !== "all" && item.getAttribute("data-filter-value") !== value;
        });
      });
    });
  });

  /* ---------- Comparación claro / oscuro (caso de estudio) ---------- */
  const themeShell = $("[data-theme-shell]");
  if (themeShell) {
    const themeButtons = $$("[data-theme-set]", themeShell);
    const themeLabels = $$("[data-theme-label]", themeShell);
    const themeStatus = $("[data-theme-status]", themeShell);

    const setTheme = (theme) => {
      const dark = theme === "dark";
      themeShell.classList.toggle("theme-dark", dark);
      themeButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-theme-set") === theme));
      });
      themeLabels.forEach((label) => {
        label.textContent = dark ? "Oscuro" : "Claro";
      });
      if (themeStatus) {
        themeStatus.textContent = dark ? "Vista previa en tema oscuro." : "Vista previa en tema claro.";
      }
    };

    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => setTheme(btn.getAttribute("data-theme-set")));
    });
    setTheme("light");
  }

  /* ---------- Avisos flotantes ---------- */
  let toastRegion = $(".toast-region");
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toast-region";
    toastRegion.setAttribute("role", "status");
    toastRegion.setAttribute("aria-live", "polite");
    document.body.appendChild(toastRegion);
  }

  window.showToast = (message, ok = true) => {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#${
      ok ? "i-check-circle" : "i-alert"
    }"></use></svg><span></span>`;
    toast.querySelector("span").textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => {
      toast.style.transition = "opacity 160ms ease, transform 160ms ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(6px)";
      window.setTimeout(() => toast.remove(), 180);
    }, 3200);
  };

  /* ---------- Autoajuste de textareas ---------- */
  $$("textarea[data-autosize]").forEach((area) => {
    const resize = () => {
      area.style.height = "auto";
      area.style.height = `${Math.max(area.scrollHeight, 120)}px`;
    };
    area.addEventListener("input", resize);
    resize();
  });

  /* ---------- Demostración: alternar contraseña ---------- */
  $$("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.getAttribute("data-toggle-password"));
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña");
      const use = btn.querySelector("use");
      if (use) use.setAttribute("href", show ? "assets/icons.svg#i-eye-off" : "assets/icons.svg#i-eye");
    });
  });
})();
