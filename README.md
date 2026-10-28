# 🍽️ Sistema de Gestión de Reservas para Restaurantes

Aplicación web desarrollada con **React** y **Vite** para la gestión centralizada de mesas, control de disponibilidad en tiempo real (formato 24h) y validación reactiva anti-duplicados.

---

## 👥 Integrantes del Proyecto
- **Jhon Ballon** (Desarrollo Frontend & Control de Versiones)
- *(Agregar compañeros de equipo si aplica)*

---

## 🚀 Características Principales
- **Formulario Reactivo (`ReservationForm`):** Selector de horarios en formato 24 horas (`00:00` a `23:00`), selector dinámico de mesas y validaciones de campos requeridos.
- **Control Anti-Duplicados:** Detección automática de conflictos de horario y mesa en tiempo real mediante `useEffect`, bloqueando la reserva si la mesa ya está ocupada en esa franja.
- **Mapa de Disponibilidad (`CalendarView`):** Indicador visual interactivo del estado de las mesas (verde para disponible, rojo para ocupada) filtrado por fecha y hora.
- **Panel Administrativo (`ReservationList`):** Tabla de control de reservas activas con opción de cancelación y liberación de turnos.

---

## 🛠️ Stack Tecnológico
- **Frontend:** React 18, Vite, JavaScript (ES6+), JSX, CSS3.
- **Control de Estado:** Hooks de React (`useState`, `useEffect`).
- **Control de Versiones:** Git & GitHub.
- **Diseño & Prototipado:** Figma (Componentes, Auto Layout y Prototipo Interactivo).

---

## 🎨 Prototipo UX/UI en Figma
- Puedes interactuar con los wireframes y el flujo de navegación aquí:  
  👉 https://www.figma.com/board/pVJWW6IBvCf0NZFbFyyGCX/%22Sistema-de-Reservas---Restaurante%22?node-id=0-1&t=he6xreaLTedIPTl6-0
  

---

## 💻 Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/jhonblade1/sistema-reservas.git](https://github.com/jhonblade1/sistema-reservas.git)
   cd sistema-reservas
