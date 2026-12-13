import { loginSchema, registerSchema } from '../auth.schema';

describe('auth.schema validation', () => {
  describe('loginSchema', () => {
    it('accepts valid credentials and trims whitespace', () => {
      const result = loginSchema.safeParse({
        username: '  emilys  ',
        password: 'emilyspass',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.username).toBe('emilys');
      }
    });

    it('rejects usernames shorter than 3 chars or with invalid symbols', () => {
      expect(
        loginSchema.safeParse({ username: 'ab', password: 'password123' }).success
      ).toBe(false);
      expect(
        loginSchema.safeParse({ username: 'bad user!', password: 'password123' }).success
      ).toBe(false);
    });

    it('rejects passwords shorter than 6 characters', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: '123',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Emily',
      lastName: 'Johnson',
      username: 'emily_j',
      email: 'emily@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
    };

    it('accepts a valid registration payload', () => {
      expect(registerSchema.safeParse(validPayload).success).toBe(true);
    });

    it('rejects mismatched passwords with error attached to confirmPassword', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'Password2',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain('confirmPassword');
      }
    });

    it('rejects invalid emails and weak passwords without numbers', () => {
      expect(
        registerSchema.safeParse({ ...validPayload, email: 'not-an-email' }).success
      ).toBe(false);
      expect(
        registerSchema.safeParse({
          ...validPayload,
          password: 'OnlyLetters',
          confirmPassword: 'OnlyLetters',
        }).success
      ).toBe(false);
    });
  });
});
