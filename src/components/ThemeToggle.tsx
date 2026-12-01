import { useEffect, useState } from 'react';

const KEY = 'leaveflow-theme';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem(KEY) === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <button type="button" className="ghost compact" onClick={() => setDark((v) => !v)}>
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}
