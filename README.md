# MesaFácil 2.0 — Sistema de Gestión de Reservas para Restaurantes

Aplicación web full-stack desarrollada con **React 19 + Vite 8**, **Node.js + Express 5** y **Oracle Database (ORCLPDB)** para la gestión integral de reservas, mesas, clientes y personal de restaurante.

## Arquitectura del Proyecto
- ackend/src/config/: Pool de conexiones Oracle y validación de variables de entorno.
- ackend/src/repositories/: Consultas SQL parametrizadas contra Oracle (USUARIOS, CLIENTES, MESAS, AREAS, RESERVAS, VW_CALENDARIO_RESERVAS).
- ackend/src/services/: Lógica de negocio y control transaccional (commit / ollback).
- ackend/src/validators/: Validación y sanitización de entradas.
- ackend/src/controllers/: Controladores HTTP delgados.
- ackend/src/middleware/: Autenticación JWT (erificarToken), autorización por roles (utorizarRoles) y manejo centralizado de errores Oracle (ORA-20001..20004).
- ackend/src/routes/: Enrutamiento modular protegido bajo /api.
- src/config/ y src/services/: Cliente HTTP centralizado (piClient.js) con VITE_API_URL e inyección automática de Bearer token.
- src/context/AuthContext.jsx y src/hooks/: Estado global con useContext + useReducer, además de hooks useAuth, useReservations y useMesas.
- src/pages/ y src/components/: Vistas modulares optimizadas con React.memo, useMemo y useCallback.
- src/__tests__/: Pruebas unitarias y de componentes con Vitest y React Testing Library.

## Comandos de Ejecución y Verificación
- **Backend (ackend/):** 
pm run dev (desarrollo) | 
pm start (producción, puerto 3001).
- **Frontend (raíz):** 
pm run dev (desarrollo) | 
pm run lint (oxlint) | 
pm test (vitest) | 
pm run build (producción).