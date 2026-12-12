export const authCookieName = 'access_token';
export const tokenLifetimeSeconds = 3600;
export interface AuthCredentials {
  username: string | undefined;
  password: string | undefined;
}

export interface TokenSigningConfig {
  username: string;
  salt: string;
}
