import { User, LoginRequest, LoginResponse } from '../types';
import { signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../../mobile-web/firebase';

// Dev: point to local API via env; empty means mock
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';
const LOGIN_EMAIL_DOMAIN = process.env.EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN || process.env.VITE_LOGIN_EMAIL_DOMAIN || 'example.com';

export class AuthService {
  private static user: User | null = null;
  private static token: string | null = null;

  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const usernameInput = (credentials.username || '').trim();
      const derivedEmail = usernameInput.includes('@')
        ? usernameInput
        : `${usernameInput}@${LOGIN_EMAIL_DOMAIN}`;

      // Use mock authentication for now (Firebase Auth requires user creation)
      if (usernameInput && credentials.password) {
        console.log('AuthService.login: Using mock authentication for development');
        const mockUser: User = {
          id: 'dev-user',
          email: derivedEmail,
          role: 'sales_manager',
          name: usernameInput,
          token: 'dev-token'
        };
        this.user = mockUser;
        this.token = mockUser.token;
        await this.storeUser(mockUser);
        await this.storeToken(mockUser.token);
        return { success: true, user: mockUser, token: mockUser.token };
      } else {
        return { success: false, error: 'Invalid credentials' };
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: usernameInput,
          email: derivedEmail,
          password: credentials.password,
        }),
      });

      const data = await response.json();

      if (data.success && data.user && data.token) {
        this.user = data.user;
        this.token = data.token;
        
        // Store in AsyncStorage for persistence
        await this.storeUser(data.user);
        await this.storeToken(data.token);
        
        return {
          success: true,
          user: data.user,
          token: data.token,
        };
      } else {
        return {
          success: false,
          error: data.error || 'Login failed',
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      // Fallback dev mock
      const usernameInput = (credentials.username || '').trim();
      if (usernameInput && credentials.password) {
        const derivedEmail = usernameInput.includes('@')
          ? usernameInput
          : `${usernameInput}@${LOGIN_EMAIL_DOMAIN}`;
        const mockUser: User = {
          id: 'dev-user',
          email: derivedEmail,
          role: 'sales_manager',
          name: usernameInput,
          token: 'dev-token'
        };
        this.user = mockUser;
        this.token = mockUser.token;
        await this.storeUser(mockUser);
        await this.storeToken(mockUser.token);
        return { success: true, user: mockUser, token: mockUser.token };
      }
      return {
        success: false,
        error: 'Network error. Please check your connection.',
      };
    }
  }

  static async logout(): Promise<void> {
    try {
      if (auth) {
        await firebaseSignOut(auth);
      }
    } catch (error) {
      console.error('AuthService.logout: Firebase signout error:', error);
    }
    
    this.user = null;
    this.token = null;
    await this.clearStoredData();
  }

  static getCurrentUser(): User | null {
    return this.user;
  }

  static getToken(): string | null {
    return this.token;
  }

  static isAuthenticated(): boolean {
    return this.user !== null && this.token !== null;
  }

  static hasRole(role: string): boolean {
    return this.user?.role === role;
  }

  static async initializeAuth(): Promise<User | null> {
    try {
      // Try to load stored user and token
      const storedUser = await this.getStoredUser();
      const storedToken = await this.getStoredToken();
      
      if (storedUser && storedToken) {
        this.user = storedUser;
        this.token = storedToken;
        return storedUser;
      }
      
      return null;
    } catch (error) {
      console.error('Auth initialization error:', error);
      return null;
    }
  }

  private static async storeUser(user: User): Promise<void> {
    // Implementation for AsyncStorage
    // await AsyncStorage.setItem('user', JSON.stringify(user));
    console.log('Storing user:', user);
  }

  private static async storeToken(token: string): Promise<void> {
    // Implementation for AsyncStorage
    // await AsyncStorage.setItem('token', token);
    console.log('Storing token:', token);
  }

  private static async getStoredUser(): Promise<User | null> {
    // Implementation for AsyncStorage
    // const userStr = await AsyncStorage.getItem('user');
    // return userStr ? JSON.parse(userStr) : null;
    return null;
  }

  private static async getStoredToken(): Promise<string | null> {
    // Implementation for AsyncStorage
    // return await AsyncStorage.getItem('token');
    return null;
  }

  private static async clearStoredData(): Promise<void> {
    // Implementation for AsyncStorage
    // await AsyncStorage.removeItem('user');
    // await AsyncStorage.removeItem('token');
    console.log('Clearing stored data');
  }
}
