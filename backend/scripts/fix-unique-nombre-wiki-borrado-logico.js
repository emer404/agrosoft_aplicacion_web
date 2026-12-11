// Corrige las restricciones UNIQUE completas de nombre de las tablas de la
// Wiki Agronomica (epas, tipos_cultivos_wiki, wiki_tipo_epa): con un UNIQUE
// común, el borrado lógico dejaba el nombre reservado para siempre
// (DELETE a una EPA devolvía 200, pero crear otra con el mismo nombre
// devolvía 409). Se reemplazan por índices únicos parciales
// WHERE deleted_at IS NULL, que solo exigen unicidad entre registros
// vigentes y permiten reutilizar el nombre de un registro eliminado.
//
// Necesario porque TypeORM tiene synchronize: false (las restricciones
// viven solo en la BD, como los CHECK/FK).
// Uso: node scripts/fix-unique-nombre-wiki-borrado-logico.js
//
// Idempotente: si el índice parcial ya existe, lo deja tal cual. Si el
// UNIQUE completo ya fue retirado, no lo busca. Si hay nombres duplicados
// entre registros vigentes, la creación del índice falla y lo reporta.
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) =>
  env
    .split('\n')
    .find((l) => l.startsWith(k + '='))
    ?.split('=')[1]
    ?.trim();

const TABLAS = [
  { tabla: 'epas', constraint: 'uq_epas_nombre' },
  { tabla: 'tipos_cultivos_wiki', constraint: 'uq_tipos_cultivos_wiki_nombre' },
  { tabla: 'wiki_tipo_epa', constraint: 'uq_wiki_tipo_epa_nombre' },
];

(async () => {
  const client = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });

  await client.connect();

  for (const { tabla, constraint } of TABLAS) {
    // El UNIQUE completo es una constraint; el parcial es un índice con el
    // mismo nombre. Si la constraint sigue existiendo, se retira primero
    // (borra su indice) para luego crear el parcial con ese nombre.
    await client.query(
      `ALTER TABLE "${tabla}" DROP CONSTRAINT IF EXISTS "${constraint}"`,
    );
    await client.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "${constraint}" ON "${tabla}" (nombre) WHERE deleted_at IS NULL`,
    );
    console.log(
      `✔ ${tabla}: "${constraint}" ahora es un índice único parcial WHERE deleted_at IS NULL`,
    );
  }

  await client.end();
  console.log('Listo.');
})().catch((error) => {
  console.error('❌ Error al corregir los UNIQUE de la wiki:', error.message);
  process.exit(1);
});
