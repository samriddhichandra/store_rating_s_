import { Moon, Sun } from 'lucide-react';

const ThemeToggle = ({ theme, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    className="theme-toggle"
    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
  >
    {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
    <span>{theme === 'light' ? '' : ''}</span>
  </button>
);

export default ThemeToggle;
