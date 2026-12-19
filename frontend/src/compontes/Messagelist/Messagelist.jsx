import styles from "./Messagelist.module.css";
import Message from "../Message/Message";
import { useEffect, useRef } from "react";

function Messagelist({ conversations = [] }) {
  const messageListRef = useRef(null);

  useEffect(() => {
    const messageList = messageListRef.current;

    if (messageList) {
      messageList.scrollTo({
        top: messageList.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [conversations]);

  if (conversations.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h1>What are you doing?</h1>
      </div>
    );
  }

  return (
    <div className={styles.messageList} ref={messageListRef}>
      {conversations.map((conversation) => (
        <Message key={conversation.id} conversation={conversation} />
      ))}
    </div>
  );
}

export default Messagelist;
