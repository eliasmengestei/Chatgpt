import styles from "./Message.module.css";
import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";

function Message({ conversation }) {
  const isUser = conversation.role === "user";

  return (
    <article
      className={`${styles.message} ${
        isUser ? styles.userMessage : styles.assistantMessage
      }`}
    >
      <div className={styles.avatar} aria-hidden="true">
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>

      <div className={styles.messageBody}>
        <span className={styles.role}>{isUser ? "You" : "Assistant"}</span>

        {isUser ? (
          <p className={styles.content}>{conversation.content}</p>
        ) : (
          <div className={`${styles.content} ${styles.markdown}`}>
            <ReactMarkdown>{conversation.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </article>
  );
}

export default Message;
