import { Bell, Plus, Search } from "lucide-react";
import styles from "./Topbar.module.css";

type TopbarProps = {
  search: string;
  onSearch: (value: string) => void;
  onAddTask: () => void;
};

export default function Topbar({ search, onSearch, onAddTask }: TopbarProps) {
  return (
    <header className={styles.topbar}>
      <label className={styles.search}>
        <Search aria-hidden="true" size={18} />
        <input
          aria-label="Search your tasks"
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search your tasks..."
          type="search"
          value={search}
        />
        <kbd>⌘ K</kbd>
      </label>
      <div className={styles.actions}>
        <span aria-label="Notifications" className={styles.notification}>
          <Bell aria-hidden="true" size={20} />
          <i />
        </span>
        <button className={styles.addButton} onClick={onAddTask} type="button">
          <Plus aria-hidden="true" size={20} />
          ADD TASK
        </button>
      </div>
    </header>
  );
}
