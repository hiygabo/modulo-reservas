import * as bcrypt from 'bcryptjs';
import { Rol } from '../common/enums';
import dataSource from './data-source';
import { Cancha, Horario, Usuario } from './entities';

const dias = [1, 2, 3, 4, 5, 6, 7];

async function crearUsuarios() {
  const usuarios = dataSource.getRepository(Usuario);

  const [passwordEmpleado, passwordCliente] = await Promise.all([
    bcrypt.hash('Empleado123*', 10),
    bcrypt.hash('Cliente123*', 10),
  ]);

  const empleado = await usuarios.findOneBy({
    email: 'empleado@canchas.com',
  });

  if (empleado) {
    empleado.nombre = 'Empleado de reservas';
    empleado.password = passwordEmpleado;
    empleado.rol = Rol.EMPLEADO;
    empleado.activo = true;
    await usuarios.save(empleado);
  } else {
    await usuarios.save(
      usuarios.create({
        nombre: 'Empleado de reservas',
        email: 'empleado@canchas.com',
        password: passwordEmpleado,
        rol: Rol.EMPLEADO,
      }),
    );
  }

  const cliente = await usuarios.findOneBy({
    email: 'cliente@demo.com',
  });

  if (cliente) {
    cliente.nombre = 'Cliente de prueba';
    cliente.password = passwordCliente;
    cliente.rol = Rol.CLIENTE;
    cliente.activo = true;
    await usuarios.save(cliente);
  } else {
    await usuarios.save(
      usuarios.create({
        nombre: 'Cliente de prueba',
        email: 'cliente@demo.com',
        password: passwordCliente,
        rol: Rol.CLIENTE,
      }),
    );
  }
}

async function crearCanchasYHorarios() {
  const canchas = dataSource.getRepository(Cancha);
  const horarios = dataSource.getRepository(Horario);

  const datosCanchas = [
    {
      nombre: 'Cancha El Golazo',
      descripcion: 'Cancha sintética de fútbol 5',
      precioHora: 80000,
    },
    {
      nombre: 'Cancha La Bombonera',
      descripcion: 'Cancha sintética de fútbol 7',
      precioHora: 100000,
    },
    {
      nombre: 'Cancha Los Cracks',
      descripcion: 'Cancha sintética de fútbol 5 con iluminación nocturna',
      precioHora: 85000,
    },
    {
      nombre: 'Cancha La Cantera',
      descripcion: 'Cancha sintética de fútbol 7 con graderías',
      precioHora: 110000,
    },
    {
      nombre: 'Cancha El Parque',
      descripcion: 'Cancha de fútbol 5 al aire libre',
      precioHora: 70000,
    },
    {
      nombre: 'Cancha San José',
      descripcion: 'Cancha techada de fútbol 5',
      precioHora: 95000,
    },
    {
      nombre: 'Cancha Villa Olímpica',
      descripcion: 'Cancha múltiple para fútbol y baloncesto',
      precioHora: 120000,
    },
    {
      nombre: 'Cancha La Esperanza',
      descripcion: 'Cancha sintética de fútbol 7',
      precioHora: 90000,
    },
    {
      nombre: 'Cancha Los Pinos',
      descripcion: 'Cancha de fútbol 5 rodeada de áreas verdes',
      precioHora: 75000,
    },
    {
      nombre: 'Cancha El Roble',
      descripcion: 'Cancha sintética de fútbol 8 con vestuarios',
      precioHora: 140000,
    },
    {
      nombre: 'Cancha Las Palmas',
      descripcion: 'Cancha de fútbol 7 con iluminación LED',
      precioHora: 100000,
    },
    {
      nombre: 'Cancha Central',
      descripcion: 'Cancha techada de fútbol 7 para torneos',
      precioHora: 150000,
    },
    {
      nombre: 'Cancha El Mirador',
      descripcion: 'Cancha sintética de fútbol 5 con vista panorámica',
      precioHora: 80000,
    },
    {
      nombre: 'Cancha La Unión',
      descripcion: 'Cancha de fútbol 8 con césped natural',
      precioHora: 130000,
    },
  ];

  for (const datosCancha of datosCanchas) {
    let cancha = await canchas.findOneBy({ nombre: datosCancha.nombre });

    if (cancha) {
      cancha.descripcion = datosCancha.descripcion;
      cancha.precioHora = datosCancha.precioHora;
      cancha.activa = true;
      cancha = await canchas.save(cancha);
    } else {
      cancha = await canchas.save(canchas.create(datosCancha));
    }

    for (const diaSemana of dias) {
      const existente = await horarios.findOneBy({
        canchaId: cancha.id,
        diaSemana,
        horaInicio: '08:00',
        horaFin: '22:00',
      });

      if (existente) {
        existente.activo = true;
        await horarios.save(existente);
      } else {
        await horarios.save(
          horarios.create({
            canchaId: cancha.id,
            diaSemana,
            horaInicio: '08:00',
            horaFin: '22:00',
          }),
        );
      }
    }
  }
}

async function main() {
  await dataSource.initialize();

  try {
    await crearUsuarios();
    await crearCanchasYHorarios();

    console.log('Datos de prueba creados correctamente.');
    console.log('Empleado: empleado@canchas.com / Empleado123*');
    console.log('Cliente: cliente@demo.com / Cliente123*');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
