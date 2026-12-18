const data = require('../data/preloaded.json');
const { createApp } = require('./app');
const { systemClock } = require('./clock');
const { InMemoryRepository } = require('./repositories/InMemoryRepository');
const { Usuario } = require('./domain/Usuario');
const { Animal } = require('./domain/Animal');
const Hospitalizacion = require('./domain/Hospitalizacion');
const { ControlAcceso } = require('./services/ControlAcceso');
const { RepositorioAnimales } = require('./repositories/RepositorioAnimales');
const { RepositorioCitas } = require('./repositories/RepositorioCitas');
const RepositorioHospitalizaciones = require('./repositories/RepositorioHospitalizaciones');
const { RepositorioClinica } = require('./repositories/RepositorioClinica');
// Tutorial HU-12: estas dos líneas se borran antes de la v1.0.0.
const { RoomBookingRepository } = require('./repositories/RoomBookingRepository');
const { InMemoryNoticeService } = require('./services/InMemoryNoticeService');

const PORT = process.env.PORT || 3000;

// Usuarios de la clínica (todas las historias): el control de acceso los busca por la
// cabecera x-usuario.
const controlAcceso = new ControlAcceso(data.usuarios.map((datos) => new Usuario(datos)));

// Animales con sus propietarios e historial (HU-01, HU-06 y HU-07).
const animales = new RepositorioAnimales();
data.animales.forEach((datos) => animales.guardar(new Animal(datos)));

// Boxes ocupados (HU-06).
const hospitalizaciones = new RepositorioHospitalizaciones();
data.hospitalizaciones.forEach((datos) => hospitalizaciones.guardar(
  new Hospitalizacion({ ...datos, fechaIngreso: new Date(datos.fechaIngreso) }),
));

// Aquí se crean los repositorios en memoria con los datos precargados, el reloj real
// y las implementaciones falsas de los servicios externos.
const app = createApp({
  controlAcceso,
  animales,
  citas: new RepositorioCitas(data.citas),
  horario: data.horario,
  hospitalizaciones,
  repositorioClinica: new RepositorioClinica({ medicamentos: data.medicamentos }),
  // Tutorial HU-12: rooms, bookings y notices se borran antes de la v1.0.0.
  rooms: new InMemoryRepository(data.rooms),
  bookings: new RoomBookingRepository(data.bookings),
  notices: new InMemoryNoticeService(),
  clock: systemClock,
});

app.listen(PORT, () => {
  console.log(`Backend en marcha en http://localhost:${PORT}`);
});
