
const STORAGE_KEY = 'mesafacil_reservas_v2';

export function obtenerReservas() {
  try {
    const datos = localStorage.getItem(STORAGE_KEY);

    if (!datos) return [];

    const reservas = JSON.parse(datos);

    return Array.isArray(reservas) ? reservas : [];
  } catch (error) {
    console.error('Error al recuperar las reservas:', error);
    return [];
  }
}

export function guardarReservas(reservas) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reservas));
    return true;
  } catch (error) {
    console.error('Error al guardar las reservas:', error);
    return false;
  }
}

export function eliminarTodasLasReservas() {
  localStorage.removeItem(STORAGE_KEY);
}
