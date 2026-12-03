export interface Credentials {
  email: string;
  password: string;
}

/** Registration data of a new user. */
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

/** Response of POST /register and POST /login. */
export interface AuthData {
  user: UserProfile;
  token: string;
  expiration: { hours: number };
  loginTime: string;
}

/** Logged-in test user: the data used to register + session token. */
export interface UserSession {
  user: NewUser;
  userId: number;
  token: string;
}
