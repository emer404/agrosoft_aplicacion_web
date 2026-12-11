// Crea las tablas de la Wiki Agronómica/EPA (tipos_cultivos_wiki, wiki_tipo_epa,
// epas y epa_tipos_cultivos_wiki).
// OJO: usa un DataSource con SOLO esas entidades, por lo que no toca las demás tablas.
// Uso: npm run build && node scripts/crear-tablas-wiki-agronomica.js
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
  require(path.join(
    D,
    'tipos_cultivos_wiki/infrastructure/persistence/tipo-cultivo-wiki.orm-entity.js',
  )).TipoCultivoWikiOrmEntity,
  require(path.join(
    D,
    'wiki_tipo_epa/infrastructure/persistence/wiki-tipo-epa.orm-entity.js',
  )).WikiTipoEpaOrmEntity,
  require(path.join(
    D,
    'epas/infrastructure/persistence/epa.orm-entity.js',
  )).EpaOrmEntity,
  require(path.join(
    D,
    'epa_tipos_cultivos_wiki/infrastructure/persistence/epa-tipo-cultivo-wiki.orm-entity.js',
  )).EpaTipoCultivoWikiOrmEntity,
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
    synchronize: true, // solo sincroniza las 4 entidades cargadas
    logging: false,
  });

  await ds.initialize();

  // Refuerza en la base las reglas que TypeORM no genera solo con las entidades
  // (únicas, CHECK y claves foráneas), igual que en backend/db/schema.sql.
  await ds.query(`
    DO $$
    BEGIN
      CREATE UNIQUE INDEX IF NOT EXISTS uq_tipos_cultivos_wiki_nombre
        ON tipos_cultivos_wiki (nombre) WHERE deleted_at IS NULL;

      CREATE UNIQUE INDEX IF NOT EXISTS uq_wiki_tipo_epa_nombre
        ON wiki_tipo_epa (nombre) WHERE deleted_at IS NULL;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_wiki_tipo_epa_enum') THEN
        ALTER TABLE wiki_tipo_epa ADD CONSTRAINT ck_wiki_tipo_epa_enum
          CHECK ("tipoEpaEnum" IN ('ENFERMEDAD', 'PLAGA', 'ARVENSE', 'DEFICIENCIA'));
      END IF;

      CREATE UNIQUE INDEX IF NOT EXISTS uq_epas_nombre
        ON epas (nombre) WHERE deleted_at IS NULL;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_epas_tipo') THEN
        ALTER TABLE epas ADD CONSTRAINT ck_epas_tipo
          CHECK ("tipoEpa" IN ('ENFERMEDAD', 'PLAGA', 'ARVENSE', 'DEFICIENCIA'));
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_epas_severidad') THEN
        ALTER TABLE epas ADD CONSTRAINT ck_epas_severidad
          CHECK (severidad IN ('ALTA', 'MEDIA', 'BAJA'));
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_epas_incidencia') THEN
        ALTER TABLE epas ADD CONSTRAINT ck_epas_incidencia
          CHECK (incidencia BETWEEN 0 AND 100);
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ck_epas_meses') THEN
        ALTER TABLE epas ADD CONSTRAINT ck_epas_meses
          CHECK ("mesesProbables" IS NULL OR "mesesProbables" <@ ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]);
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_epas_usuario') THEN
        ALTER TABLE epas ADD CONSTRAINT fk_epas_usuario
          FOREIGN KEY ("creadoPorUsuarioId") REFERENCES usuarios (id) ON DELETE SET NULL ON UPDATE CASCADE;
      END IF;

      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_etc_epa') THEN
        ALTER TABLE epa_tipos_cultivos_wiki ADD CONSTRAINT fk_etc_epa
          FOREIGN KEY ("epaId") REFERENCES epas (id) ON DELETE CASCADE ON UPDATE CASCADE;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_etc_tipo') THEN
        ALTER TABLE epa_tipos_cultivos_wiki ADD CONSTRAINT fk_etc_tipo
          FOREIGN KEY ("tipoCultivoWikiId") REFERENCES tipos_cultivos_wiki (id) ON DELETE CASCADE ON UPDATE CASCADE;
      END IF;
    END $$;
  `);

  console.log('✔ Tablas de la wiki agronómica creadas/verificadas por TypeORM');
  await ds.destroy();
  console.log('Listo.');
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
