// Platzhalter: spaeter aus OpenAPI (apps/api -> /api/docs-json) generieren.
export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null | Promise<string | null>;
  getRefreshToken?: () => string | null | Promise<string | null>;
  setTokens?: (tokens: AuthTokens | null) => void | Promise<void>;
  onUnauthorized?: () => void;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  locale: string;
}

export interface AuthResponse extends AuthTokens {
  user: AuthUser;
}

export interface ClubListItem {
  id: string;
  name: string;
  minorAccountAge: number;
  _count: { members: number; divisions: number };
}

export interface ClubDetail {
  id: string;
  name: string;
  minorAccountAge: number;
  divisions: Array<{
    id: string;
    name: string;
    _count: { memberships: number };
    teams: Array<{
      id: string;
      name: string;
      birthYearFrom: number | null;
      birthYearTo: number | null;
      _count: { memberships: number };
    }>;
  }>;
  members: Array<{
    id: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    email: string | null;
    status: 'ACTIVE' | 'PASSIVE';
  }>;
}

export interface NamedRef {
  id: string;
  name: string;
}

export interface MemberSummary {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string | null;
  status: 'ACTIVE' | 'PASSIVE';
}

export interface DivisionDetail {
  id: string;
  name: string;
  clubId: string;
  teams: Array<{
    id: string;
    name: string;
    birthYearFrom: number | null;
    birthYearTo: number | null;
    _count: { memberships: number };
  }>;
  memberships: Array<{
    id: string;
    status: 'ACTIVE' | 'PASSIVE';
    member: MemberSummary;
    function: NamedRef | null;
  }>;
}

export interface TeamDetail {
  id: string;
  name: string;
  divisionId: string;
  birthYearFrom: number | null;
  birthYearTo: number | null;
  division: NamedRef;
  memberships: Array<{
    id: string;
    member: MemberSummary;
    function: NamedRef | null;
  }>;
}

export interface MemberDetail {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string | null;
  phone: string | null;
  status: 'ACTIVE' | 'PASSIVE';
  function: NamedRef | null;
  divisionMemberships: Array<{
    id: string;
    status: 'ACTIVE' | 'PASSIVE';
    division: NamedRef;
    function: NamedRef | null;
  }>;
  teamMemberships: Array<{
    id: string;
    team: NamedRef & { divisionId: string; division: NamedRef };
    function: NamedRef | null;
  }>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message?: string,
  ) {
    super(message ?? `HTTP_${status}`);
    this.name = 'ApiError';
  }
}

export function createApiClient({
  baseUrl,
  getToken,
  getRefreshToken,
  setTokens,
  onUnauthorized,
}: ApiClientOptions) {
  let refreshPromise: Promise<boolean> | null = null;

  async function refreshAccessToken(): Promise<boolean> {
    if (!getRefreshToken || !setTokens) return false;
    const refreshToken = await getRefreshToken();
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        await setTokens(null);
        return false;
      }
      const data = (await res.json()) as AuthResponse;
      await setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      return true;
    } catch {
      await setTokens(null);
      return false;
    }
  }

  async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    const token = getToken ? await getToken() : null;
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });

    if (res.status === 401 && !retried && path !== '/auth/login' && path !== '/auth/refresh') {
      if (!refreshPromise) refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const refreshed = await refreshPromise;
      if (refreshed) return request<T>(path, init, true);
      onUnauthorized?.();
      throw new ApiError(401);
    }

    if (!res.ok) throw new ApiError(res.status);
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  return {
    health: () => request<{ status: string }>('/health'),
    auth: {
      login: (email: string, password: string) =>
        request<AuthResponse>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }),
      refresh: (refreshToken: string) =>
        request<AuthResponse>('/auth/refresh', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        }),
      me: () => request<AuthUser>('/auth/me'),
    },
    clubs: {
      list: () => request<ClubListItem[]>('/clubs'),
      create: (name: string) =>
        request<ClubListItem>('/clubs', {
          method: 'POST',
          body: JSON.stringify({ name }),
        }),
      get: (clubId: string) => request<ClubDetail>(`/clubs/${clubId}`),
    },
    divisions: {
      get: (clubId: string, divisionId: string) =>
        request<DivisionDetail>(`/clubs/${clubId}/divisions/${divisionId}`),
    },
    teams: {
      get: (clubId: string, divisionId: string, teamId: string) =>
        request<TeamDetail>(`/clubs/${clubId}/divisions/${divisionId}/teams/${teamId}`),
    },
    members: {
      get: (clubId: string, memberId: string) =>
        request<MemberDetail>(`/clubs/${clubId}/members/${memberId}`),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
