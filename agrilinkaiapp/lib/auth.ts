import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'agrilink_token';
const USER_KEY = 'agrilink_user';

export async function setAuthData(token: string, user: any) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getUser(): Promise<any | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearAuth() {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return !!token;
}

export async function isOnboarded(): Promise<boolean> {
  const user = await getUser();
  return !!(user && user.onboardingCompleted);
}
