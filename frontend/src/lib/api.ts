const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5432/api';

export const getHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('rx_token') : null;
  const apiKey = typeof window !== 'undefined' ? localStorage.getItem('rx_apikey') : null;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (apiKey) {
    headers['X-API-Key'] = apiKey;
  }

  return headers;
};

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};
