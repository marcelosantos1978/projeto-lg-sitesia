-- Aplicar no D1 ligado a DB. Nenhuma tabela de downloads é modificada.
CREATE TABLE IF NOT EXISTS site_visitas (
  dia TEXT NOT NULL,
  visitante TEXT NOT NULL,
  pagina TEXT NOT NULL,
  pais TEXT NOT NULL,
  regiao TEXT NOT NULL,
  cidade TEXT NOT NULL,
  dispositivo TEXT NOT NULL,
  navegador TEXT NOT NULL,
  origem TEXT NOT NULL,
  vistas INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (dia, visitante, pagina, origem)
) WITHOUT ROWID;

-- v1.9.0: contadores separados por dimensão, sem histórico de navegação.
CREATE TABLE IF NOT EXISTS site_metricas (
  dia TEXT NOT NULL, grupo TEXT NOT NULL, nome TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(dia, grupo, nome)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS site_chaves_diarias (
  dia TEXT NOT NULL, chave TEXT NOT NULL,
  PRIMARY KEY(dia, chave)
) WITHOUT ROWID;
