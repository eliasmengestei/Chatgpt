import {
  Code2,
  FolderKanban,
  Image as ImageIcon,
  LayoutGrid,
  MessageSquare,
  Microscope,
  PanelLeftClose,
  Search,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const navigationItems = [
  { label: "New chat", icon: MessageSquare },
  { label: "Search chats", icon: Search },
  { label: "Images", icon: ImageIcon },
  { label: "Apps", icon: LayoutGrid },
  { label: "Deep research", icon: Microscope },
  { label: "Code", icon: Code2 },
  { label: "Projects", icon: FolderKanban },
];

function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <button
            className={styles.iconBtn}
            type="button"
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={20} />
          </button>
        </div>

        <button
          className={styles.iconBtn}
          type="button"
          aria-label="Start a new chat"
        >
          <MessageSquare size={20} />
        </button>
      </div>

      <nav className={styles.nav} aria-label="Main navigation">
        {navigationItems.map(({ label, icon: Icon }) => (
          <a className={styles.item} href="#" key={label}>
            <Icon size={18} />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <button className={styles.user} type="button">
        <span className={styles.avatar}>E</span>
        <span className={styles.userInfo}>
          <span className={styles.userName}>Elias</span>
          <span className={styles.userPlan}>Free</span>
        </span>
      </button>
    </aside>
  );
}

export default Sidebar;
