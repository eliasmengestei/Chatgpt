import { ChevronDown } from "lucide-react";
import styles from "./Chatheader.module.css";

function Chatheader() {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <samp><h1></h1>ELIASGPT</samp>
        <ChevronDown size={16} />
      </div>
      <div className={styles.right}>
        <div className={styles.avatar}>EM</div>
      </div>
    </header>
  );
}

export default Chatheader;
