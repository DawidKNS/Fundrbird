export interface Credentials {
  email: string;
  password: string;
}

/** Dane rejestracyjne nowego użytkownika. */
export interface NewUser extends Credentials {
  displayedName: string;
}

export interface UserProfile {
  id: number;
  email: string;
  displayedName: string;
  isActive: boolean;
  lastLogin: string | null;
}

/** Odpowiedź POST /register oraz POST /login. */
export interface AuthData {
  user: UserProfile;
  token: string;
  expiration: { hours: number };
  loginTime: string;
}

/** Zalogowany użytkownik testowy: dane, którymi się rejestrował + token sesji. */
export interface UserSession {
  user: NewUser;
  userId: number;
  token: string;
}
