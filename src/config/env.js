const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const ENV = {
  API_URL: rawApiUrl.replace(/\/+$/, '')
};