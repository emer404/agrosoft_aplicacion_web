// Crea una cuenta nueva con rol ADMIN o promueve una existente.
//
// El registro público (POST /usuarios) siempre asigna DEFAULT_ROL_ID (USER),
// y solo un ADMIN puede asignar roles desde la API. Como todavía no hay
// ninguno, se crea/promueve directamente en la base. Una vez que entres como
// administrador, ya puedes crear otros ADMIN desde la página «Usuarios».
//
// Uso:
//   node scripts/crear-admin.js <correo> <password>
//       -> si la cuenta no existe, la crea como ADMIN (correo ya verificado)
//       -> si ya existe, la promueve a ADMIN y deja el correo verificado
//
//   node scripts/crear-admin.js <correo>
//       -> solo promueve una cuenta existente (si no existe, avisa)
//
// Ejemplo:
//   node scripts/crear-admin.js admin@agrosoft.com Admin1234
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const ROL_ADMIN = 1;

let env = '';
try {
  env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
} catch {
  // Sin .env se usan las variables de entorno del proceso.
}

const get = (k) =>
  env
    .split('\n')
    .find((l) => l.startsWith(k + '='))
    ?.slice(k.length + 1)
    .trim() || process.env[k];

const [correoArg, passwordArg] = process.argv.slice(2);
const correo = correoArg?.trim().toLowerCase();

if (!correo) {
  console.error(
    'Uso: node scripts/crear-admin.js <correo> [password]\n' +
      '  con <password> crea la cuenta si no existe; sin <password> solo promueve una existente',
  );
  process.exit(1);
}

const hashear = (password) => (bcrypt.hash ?? bcrypt.default.hash)(password, 10);

(async () => {
  const client = new Client({
    host: get('DB_HOST'),
    port: +get('DB_PORT'),
    user: get('DB_USERNAME'),
    password: get('DB_PASSWORD'),
    database: get('DB_NAME'),
  });

  await client.connect();

  const { rows } = await client.query(
    'SELECT id, nombre, correo, "rolId" FROM usuarios WHERE correo = $1',
    [correo],
  );

  if (rows.length > 0) {
    const usuario = rows[0];

    await client.query(
      `UPDATE usuarios
          SET "rolId" = $1,
              estado = 'ACTIVO',
              "emailVerifiedAt" = COALESCE("emailVerifiedAt", now()),
              deleted_at = NULL,
              updated_at = now()
        WHERE id = $2`,
      [ROL_ADMIN, usuario.id],
    );

    console.log(
      `✔ Cuenta promovida a ADMIN: ${usuario.correo} (id ${usuario.id})` +
        (usuario.rolId === ROL_ADMIN ? ' [ya era ADMIN]' : ''),
    );
    console.log('  Ya puedes iniciar sesión con ese correo y su contraseña.');
    await client.end();
    return;
  }

  if (!passwordArg) {
    console.error(
      `✖ No existe una cuenta con el correo ${correo}.\n` +
        '  Vuelve a ejecutarlo con la contraseña para crearla como ADMIN:\n' +
        `    node scripts/crear-admin.js ${correo} <password>`,
    );
    await client.end();
    process.exit(1);
  }

  const passwordHash = await hashear(passwordArg);

  const insert = await client.query(
    `INSERT INTO usuarios
       (nombre, apellido, identificacion, "idFicha", "programaFormacionId",
        telefono, correo, "passwordHash", "emailVerifiedAt", estado,
        "rolId", created_at, updated_at)
     VALUES ('Administrador', 'AgroSoft', 'ADMIN', 'ADMIN', 0, '-', $1, $2,
             now(), 'ACTIVO', $3, now(), now())
     RETURNING id`,
    [correo, passwordHash, ROL_ADMIN],
  );

  console.log(
    `✔ Cuenta ADMIN creada: ${correo} (id ${insert.rows[0].id})\n` +
      '  El correo queda verificado, así que puedes entrar de inmediato.',
  );

  await client.end();
})().catch((error) => {
  console.error('❌ Error al crear/promover el administrador:', error.message);
  process.exit(1);
});
