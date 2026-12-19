ALTER TABLE conversations
MODIFY COLUMN `role` ENUM('user', 'assistant') NOT NULL DEFAULT 'user';
