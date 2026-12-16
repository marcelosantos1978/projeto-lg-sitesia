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
