CREATE TABLE IF NOT EXISTS knowledge_documents (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  route TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS copilot_conversations (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS copilot_messages (
  id INTEGER PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES copilot_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_copilot_messages_conversation
  ON copilot_messages(conversation_id, id);
CREATE INDEX IF NOT EXISTS idx_copilot_conversations_updated
  ON copilot_conversations(updated_at);
CREATE INDEX IF NOT EXISTS idx_knowledge_documents_route
  ON knowledge_documents(route);
