"use client";

export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.theme = dark ? "dark" : "light";
  }
  return (
    <button type="button" onClick={toggle} className="button-ghost" aria-label="Toggle dark mode">
      ◐
    </button>
  );
}
