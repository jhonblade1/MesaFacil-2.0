
const readline = require('readline');
const bcrypt = require('bcryptjs');
const { conectarOracle } = require('../src/config/database');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function preguntar(texto) {
  return new Promise((resolve) => {
    rl.question(texto, resolve);
  });
}

async function crearAdministrador() {
  let connection;

  try {
    console.log('\n================================');
    console.log(' MESAFÁCIL - CREAR ADMINISTRADOR');
    console.log('================================\n');

    const username = 'admin';
    const nombre = 'Administrador principal';

    const password = await preguntar(
      'Ingresa una contraseña nueva (mínimo 12 caracteres): '
    );

    if (password.length < 12) {
      throw new Error(
        'La contraseña debe tener al menos 12 caracteres.'
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    connection = await conectarOracle();

    // Verificar si el usuario ya existe
    const existente = await connection.execute(
      `SELECT ID_USUARIO
       FROM USUARIOS
       WHERE USERNAME = :username`,
      { username }
    );

    if (existente.rows.length > 0) {
      throw new Error('El usuario admin ya existe.');
    }

    // Obtener el siguiente ID disponible
    const siguienteId = await connection.execute(
      `SELECT NVL(MAX(ID_USUARIO), 0) + 1
       FROM USUARIOS`
    );

    const idUsuario = siguienteId.rows[0][0];

    // Registrar administrador
    await connection.execute(
      `INSERT INTO USUARIOS (
        ID_USUARIO,
        USERNAME,
        PASSWORD_HASH,
        NOMBRE_COMPLETO,
        ROL,
        ACTIVO
      ) VALUES (
        :id,
        :username,
        :passwordHash,
        :nombre,
        'ADMIN',
        'S'
      )`,
      {
        id: idUsuario,
        username,
        passwordHash,
        nombre
      }
    );

    await connection.commit();

    console.log('\nAdministrador creado correctamente.');
    console.log('Usuario: admin');
    console.log('Nombre: Administrador principal');
    console.log('Rol: ADMIN');
    console.log('Estado: ACTIVO');

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('\nError al crear administrador:', error.message);

  } finally {
    if (connection) {
      await connection.close();
    }

    rl.close();
  }
}

crearAdministrador();
