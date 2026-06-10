-- Control Diario — tabla principal de tareas
CREATE TABLE IF NOT EXISTS tasks (
  id            TEXT        PRIMARY KEY,
  title         TEXT        NOT NULL,
  description   TEXT,
  category      TEXT        NOT NULL DEFAULT 'otros',
  project       TEXT,
  priority      TEXT        NOT NULL DEFAULT 'media',
  status        TEXT        NOT NULL DEFAULT 'pendiente',
  due_date      TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMPTZ,
  tags          TEXT[]      DEFAULT '{}',
  note          TEXT,
  origin        TEXT        DEFAULT 'manual',
  ord           INTEGER     DEFAULT 0
);

-- Tabla de proyectos personalizados
CREATE TABLE IF NOT EXISTS custom_projects (
  id         SERIAL      PRIMARY KEY,
  name       TEXT        NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Política abierta por ahora (sin login requerido)
ALTER TABLE tasks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "open_tasks"    ON tasks            FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "open_projects" ON custom_projects  FOR ALL USING (true) WITH CHECK (true);

-- Índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_tasks_status   ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_created  ON tasks(created_at);
