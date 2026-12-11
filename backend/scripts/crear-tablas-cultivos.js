// Crea las tablas de las pantallas Cultivos y Lotes (lotes, sublotes y cultivos).
// OJO: usa un DataSource con SOLO esas entidades, por lo que no toca las demás tablas.
// Uso: npm run build && node scripts/crear-tablas-cultivos.js
const { DataSource } = require('typeorm');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) =>
  env
    .split('\n')
    .find((l) => l.startsWith(k + '='))
    ?.split('=')[1]
    ?.trim();

const D = path.join(__dirname, '..', 'dist');
const entities = [
  require(path.join(D, 'lotes/infrastructure/persistence/lote.orm-entity.js'))
    .LoteOrmEntity,
  require(path.join(
    D,
    'sublotes/infrastructure/persistence/sublote.orm-entity.js',
  )).SubloteOrmEntity,
  require(path.join(
    D,
    'cultivos/infrastructure/persistence/cultivo.orm-entity.js',
  )).CultivoOrmEntity,
];

(async () => {
  const ds = new DataSource({
    type: 'postgres',
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    username: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
    entities,
    synchronize: true, // solo sincroniza las 3 entidades cargadas
    logging: false,
  });

  await ds.initialize();

  // Refuerza en la base que un cultivo no pueda apuntar a un lote inexistente.
  await ds.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_cultivos_lote' AND conrelid = 'cultivos'::regclass
      ) THEN
        ALTER TABLE cultivos
          ADD CONSTRAINT fk_cultivos_lote
          FOREIGN KEY (lote_id) REFERENCES lotes(id);
      END IF;
    END $$;
  `);

  console.log('✔ Tablas lotes, sublotes y cultivos creadas/verificadas por TypeORM');
  await ds.destroy();
  console.log('Listo.');
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
