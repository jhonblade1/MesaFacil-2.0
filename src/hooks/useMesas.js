import { useCallback, useEffect, useState } from 'react';
import { mesasService } from '../services/mesasService';

function normalizarArea(area) {
  const valor = String(area || '').trim().toUpperCase();
  if (valor === 'SALON' || valor === 'SALÓN') return 'Salón';
  if (valor === 'TERRAZA') return 'Terraza';
  if (valor === 'VIP') return 'VIP';
  return area || 'Sin área';
}

function normalizarMesa(mesa) {
  return {
    id: mesa.ID_MESA ?? mesa.id_mesa ?? mesa.id,
    numero: mesa.NUMERO_MESA ?? mesa.numero_mesa ?? mesa.numero ?? 'Mesa',
    capacidad: Number(mesa.CAPACIDAD ?? mesa.capacidad ?? 0),
    area: normalizarArea(mesa.AREA ?? mesa.NOMBRE_AREA ?? mesa.area),
    forma: String(mesa.FORMA ?? mesa.forma ?? 'CUADRADA').toUpperCase(),
    estado: String(mesa.ESTADO ?? mesa.estado ?? 'DISPONIBLE').toUpperCase()
  };
}

export default function useMesas() {
  const [mesas, setMesas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [guardandoMesa, setGuardandoMesa] = useState(null);

  const cargarMesas = useCallback(async () => {
    try {
      setCargando(true);
      setError('');
      const resultado = await mesasService.listar();
      const registros = Array.isArray(resultado) ? resultado : resultado.mesas || [];
      setMesas(registros.map(normalizarMesa));
    } catch (err) {
      setError(err.message || 'No se pudieron consultar las mesas.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarMesas();
  }, [cargarMesas]);

  const cambiarEstadoMesa = useCallback(
    async (idMesa, nuevoEstado) => {
      try {
        setGuardandoMesa(idMesa);
        const resultado = await mesasService.cambiarEstado(idMesa, nuevoEstado);
        await cargarMesas();
        return { success: true, message: resultado.mensaje };
      } catch (err) {
        await cargarMesas();
        return { success: false, message: err.message };
      } finally {
        setGuardandoMesa(null);
      }
    },
    [cargarMesas]
  );

  return {
    mesas,
    cargando,
    error,
    guardandoMesa,
    cargarMesas,
    cambiarEstadoMesa
  };
}