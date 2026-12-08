import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';

const TOKEN_KEY = 'mesafacil_token';
const USER_KEY = 'mesafacil_usuario';

function cargarSesionInicial() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const rawUser = sessionStorage.getItem(USER_KEY);
    return token && rawUser
      ? { usuario: JSON.parse(rawUser), token }
      : { usuario: null, token: null };
  } catch {
    return { usuario: null, token: null };
  }
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        usuario: action.payload.usuario,
        token: action.payload.token
      };
    case 'LOGOUT':
      return {
        usuario: null,
        token: null
      };
    default:
      return state;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, undefined, cargarSesionInicial);

  const login = useCallback((usuario, token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
    dispatch({ type: 'LOGIN_SUCCESS', payload: { usuario, token } });
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    dispatch({ type: 'LOGOUT' });
  }, []);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('mesafacil:unauthorized', onUnauthorized);
    return () => window.removeEventListener('mesafacil:unauthorized', onUnauthorized);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        usuario: state.usuario,
        token: state.token,
        isAuthenticated: Boolean(state.usuario && state.token),
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}