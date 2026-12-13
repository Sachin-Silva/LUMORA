import * as SecureStore from 'expo-secure-store';

import {
  authenticateRegisteredAccount,
  LOCAL_TOKEN_PREFIX,
  saveRegisteredAccount,
} from '../auth.localRegistry';

describe('auth.localRegistry', () => {
  const memoryStore = new Map<string, string>();

  beforeEach(() => {
    memoryStore.clear();
    (SecureStore.getItemAsync as jest.Mock).mockImplementation(async (key: string) =>
      memoryStore.get(key) ?? null
    );
    (SecureStore.setItemAsync as jest.Mock).mockImplementation(
      async (key: string, value: string) => {
        memoryStore.set(key, value);
      }
    );
  });

  it('authenticates a newly registered user by username or email with exact password', async () => {
    await saveRegisteredAccount({
      id: 209,
      firstName: 'Sachin',
      lastName: 'Silva',
      username: 'sachin_s',
      email: 'sachin@example.com',
      password: 'Password123',
    });

    const byUsername = await authenticateRegisteredAccount('SACHIN_S', 'Password123');
    expect(byUsername).not.toBeNull();
    expect(byUsername?.user.firstName).toBe('Sachin');
    expect(byUsername?.accessToken.startsWith(LOCAL_TOKEN_PREFIX)).toBe(true);

    const byEmail = await authenticateRegisteredAccount('sachin@example.com', 'Password123');
    expect(byEmail?.user.username).toBe('sachin_s');

    const wrongPass = await authenticateRegisteredAccount('sachin_s', 'WrongPass1');
    expect(wrongPass).toBeNull();
  });
});
