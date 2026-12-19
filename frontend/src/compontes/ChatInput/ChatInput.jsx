import { useState } from "react";
import { ArrowUp, Plus } from "lucide-react";
import styles from "./ChatInput.module.css";

function ChatInput({ onSend, isSending, error }) {
  const [question, setQuestion] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isSending) return;

    try {
      await onSend(trimmedQuestion);
      setQuestion("");
    } catch {
      // App displays the server error and keeps the question for another try.
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className={styles.inputArea}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <button
          className={styles.addButton}
          type="button"
          aria-label="Add attachment"
          title="Add attachment"
        >
          <Plus size={20} />
        </button>

        <textarea
          className={styles.textarea}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message ELIASGPT"
          rows={1}
          aria-label="Message ELIASGPT"
          disabled={isSending}
        />

        <button
          className={styles.sendButton}
          type="submit"
          disabled={!question.trim() || isSending}
          aria-label={isSending ? "Sending message" : "Send message"}
        >
          {isSending ? (
            <span className={styles.spinner} aria-hidden="true" />
          ) : (
            <ArrowUp size={19} strokeWidth={2.5} />
          )}
        </button>
      </form>

      {error && <p className={styles.error}>{error}</p>}
      <p className={styles.hint}>Enter to send · Shift + Enter for a new line</p>
    </div>
  );
}

export default ChatInput;
