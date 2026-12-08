import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Login from '../pages/Login';

describe('Componente Login', () => {
  it('renderiza el formulario de acceso con campos obligatorios', () => {
    render(<Login onLogin={vi.fn()} />);
    expect(screen.getByText('MesaFácil')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ingresa tu usuario')).toBeRequired();
    expect(screen.getByPlaceholderText('Ingresa tu contraseña')).toBeRequired();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeEnabled();
  });
});