import { HttpClient } from './http-client';
import { HttpError } from './http-error';

export class FetchClient implements HttpClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(url: string, config?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}/${url}`, {
      ...config,
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => undefined);

      if (
        response.status === 401 &&
        url !== 'sessions' &&
        typeof window !== 'undefined'
      ) {
        await fetch(`${this.baseUrl}/sign-out`, {
          method: 'POST',
          credentials: 'include',
        });

        window.location.replace('/sign-in');
      }

      throw new HttpError(response.status, errorData);
    }

    const hasBody =
      response.status !== 204 &&
      response.headers.get('content-length') !== '0' &&
      response.headers.get('content-type')?.includes('application/json');

    return (hasBody ? response.json() : undefined) as Promise<T>;
  }

  async post(url: string, data: unknown): Promise<Response> {
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  put(url: string, data?: unknown): Promise<Response> {
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async get<T>(url: string): Promise<T> {
    return this.request(url, {
      method: 'GET',
    });
  }

  delete<T>(url: string): Promise<T> {
    return this.request(url, {
      method: 'DELETE',
    });
  }
}
