-- Reconstructed from the queries in the supplied Worker; no production records.
CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    questions TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attempts (
    id TEXT PRIMARY KEY,
    lesson TEXT NOT NULL,
    name TEXT NOT NULL,
    circle TEXT NOT NULL,
    started INTEGER NOT NULL,
    score INTEGER,
    elapsed INTEGER
);

CREATE INDEX IF NOT EXISTS attempts_ranking_idx
    ON attempts(lesson, circle, score DESC, elapsed ASC);
