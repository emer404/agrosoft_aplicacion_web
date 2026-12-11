// Agrega la columna correo a la tabla email_codes, que asocia cada código al
// correo al que fue enviado (un código del correo anterior ya no puede
// confirmar el correo nuevo).
// Necesario porque TypeORM tiene synchronize: false.
// Uso: node scripts/add-email-codes-correo.js
//
// La columna queda nullable a propósito: los códigos emitidos antes de este
// cambio no tienen correo asociado y quedan inutilizables para verificar.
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

(async () => {
  const client = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });

  await client.connect();
  await client.query(
    'ALTER TABLE "email_codes" ADD COLUMN IF NOT EXISTS "correo" character varying(255)',
  );
  console.log('✔ Columna correo agregada/verificada en email_codes');
  await client.end();
})().catch((error) => {
  console.error('❌ Error al actualizar email_codes:', error.message);
  process.exit(1);
});
