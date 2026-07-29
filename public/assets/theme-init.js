(() => {
      const storageKey = "relocation-open-book-theme";
      let theme = "light";

      try {
        const savedTheme = localStorage.getItem(storageKey);
        const systemPrefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
        theme = savedTheme === "dark" || savedTheme === "light"
          ? savedTheme
          : (systemPrefersDark ? "dark" : "light");
      } catch {
        theme = "light";
      }

      document.documentElement.classList.toggle("dark", theme === "dark");
      document.documentElement.dataset.theme = theme;

      const themeMeta = document.getElementById("themeColorMeta");
      if (themeMeta) {
        themeMeta.setAttribute("content", theme === "dark" ? "#080C15" : "#F7F8FC");
      }
    })();
