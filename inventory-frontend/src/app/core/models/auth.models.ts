export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
}

export interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
}