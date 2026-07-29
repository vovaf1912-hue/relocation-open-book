tailwind.config = {
      theme: {
        extend: {
          colors: {
            canvas: "rgb(var(--color-canvas) / <alpha-value>)",
            paper: "rgb(var(--color-paper) / <alpha-value>)",
            ink: "rgb(var(--color-ink) / <alpha-value>)",
            muted: "rgb(var(--color-muted) / <alpha-value>)",
            line: "rgb(var(--color-line) / <alpha-value>)",
            indigo: "rgb(var(--color-indigo) / <alpha-value>)",
            indigoDark: "rgb(var(--color-indigo-dark) / <alpha-value>)",
            indigoSoft: "rgb(var(--color-indigo-soft) / <alpha-value>)",
            emerald: "rgb(var(--color-emerald) / <alpha-value>)",
            emeraldSoft: "rgb(var(--color-emerald-soft) / <alpha-value>)",
            amber: "rgb(var(--color-amber) / <alpha-value>)",
            amberSoft: "rgb(var(--color-amber-soft) / <alpha-value>)",
            roseSoft: "rgb(var(--color-rose-soft) / <alpha-value>)"
          },
          fontFamily: {
            sans: ["Inter", "system-ui", "sans-serif"],
            display: ["Manrope", "Inter", "system-ui", "sans-serif"]
          },
          boxShadow: {
            card: "0 10px 30px rgba(16, 24, 40, 0.06)",
            hover: "0 22px 58px rgba(61, 75, 216, 0.16)",
            drawer: "0 -20px 60px rgba(16, 24, 40, 0.18)"
          }
        }
      }
    };
