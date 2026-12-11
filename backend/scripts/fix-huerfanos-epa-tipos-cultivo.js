// Limpia relaciones huerfanas en epa_tipos_cultivos_wiki: filas cuyos
// padres (epas o tipos_cultivos_wiki) ya fueron borrados logicamente.
// El ON DELETE CASCADE de las FK solo dispara ante un borrado fisico,
// asi que un soft-delete del padre dejaba el vinculo vivo pero invisible.
// Uso: node scripts/fix-huerfanos-epa-tipos-cultivo.js
// Idempotente: si no quedan huerfanos, no borra nada.
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const get = (k) =>
  env.split('\n').find((l) => l.startsWith(k + '='))?.split('=')[1]?.trim();

// Huerfano: la EPA del vinculo esta borrada logicamente (o ya no existe,
// aunque la FK lo impide) O el tipo de cultivo esta borrado logicamente.
const SQL_CONTEO = `
  SELECT COUNT(*)::int AS total FROM epa_tipos_cultivos_wiki v
  WHERE EXISTS (SELECT 1 FROM epas e WHERE e.id = v."epaId" AND e.deleted_at IS NOT NULL)
     OR EXISTS (SELECT 1 FROM tipos_cultivos_wiki t WHERE t.id = v."tipoCultivoWikiId" AND t.deleted_at IS NOT NULL)`;
const SQL_BORRADO = `
  DELETE FROM epa_tipos_cultivos_wiki v
  WHERE EXISTS (SELECT 1 FROM epas e WHERE e.id = v."epaId" AND e.deleted_at IS NOT NULL)
     OR EXISTS (SELECT 1 FROM tipos_cultivos_wiki t WHERE t.id = v."tipoCultivoWikiId" AND t.deleted_at IS NOT NULL)`;

(async () => {
  const client = new Client({
    host: get('DB_HOST'), port: +get('DB_PORT'), user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'), database: get('DB_NAME'),
  });
  await client.connect();
  const antes = await client.query(SQL_CONTEO);
  console.log(`Vinculos huerfanos antes: ${antes.rows[0].total}`);
  if (antes.rows[0].total > 0) {
    const borrado = await client.query(SQL_BORRADO);
    console.log(`✔ Borrados ${borrado.rowCount} vinculos huerfanos`);
  }
  const despues = await client.query(SQL_CONTEO);
  console.log(`Vinculos huerfanos despues: ${despues.rows[0].total}`);
  await client.end();
  console.log('Listo.');
})().catch((e) => { console.error('❌ Error limpiando huerfanos:', e.message); process.exit(1); });
