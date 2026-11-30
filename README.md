# MesaFacil 2.0 - Sistema de Gestion de Reservas para Restaurantes

Aplicacion web disenada para optimizar la gestion de reservas, mesas, clientes y personal en restaurantes. Proyecto final del curso **Desarrollo de Interfaces 2** (Zegel - III Ciclo).

## Objetivo General
Disenar, implementar, probar y documentar una interfaz web moderna para la administracion de reservas en restaurantes, aplicando principios de UX/UI, arquitectura modular en React, integracion con API REST y persistencia en Oracle Database.

## Tecnologias Utilizadas
- **Frontend:** React + Vite, CSS3 Modular, Lucide React.
- **Backend:** Node.js + Express (API RESTful).
- **Base de Datos:** Oracle Database (oracledb, vista VW_CALENDARIO_RESERVAS, trigger TRG_VALIDAR_RESERVA).
- **Seguridad:** Autenticacion mediante JWT y control de acceso por roles.

## Caracteristicas Principales
- Inicio de sesion con JWT y control de permisos por rol (ADMIN / recepcionista).
- Panel principal (Dashboard) con indicadores del dia y resumen de reservas.
- Gestion de reservas: crear, editar, listar, cancelar y finalizar (horario 07:00 a 00:00).
- Calendario mensual interactivo con filtros por estado y area.
- Gestion de mesas con cambio de estado en tiempo real (DISPONIBLE, MANTENIMIENTO, BLOQUEADA).
- Modulo de clientes y administracion de personal.

## Estructura del Proyecto
- backend/ -> Servidor API REST (Node.js + Express + Oracle)
- public/ -> Archivos estaticos
- src/components/ -> Componentes reutilizables (Sidebar, ReservationForm)
- src/hooks/ -> Custom hooks (useReservations)
- src/pages/ -> Vistas principales (Login, Dashboard, Reservations, Calendar, Tables, Clients, Personal)

## Requisitos e Instalacion
1. Clonar el repositorio: git clone [https://github.com/jhonblade1/MesaFacil-2.0.git](https://github.com/jhonblade1/MesaFacil-2.0.git)
2. Backend: entrar a backend/, ejecutar npm install, crear .env basado en backend/.env.example y ejecutar npm start (puerto 3001).
3. Frontend: en la raiz ejecutar npm install, crear .env basado en .env.example (VITE_API_URL=http://localhost:3001/api) y ejecutar npm run dev.

## Variables de Entorno
- Frontend (.env): VITE_API_URL
- Backend (backend/.env): PORT, ORACLE_USER, ORACLE_PASSWORD, ORACLE_CONNECT_STRING, JWT_SECRET
