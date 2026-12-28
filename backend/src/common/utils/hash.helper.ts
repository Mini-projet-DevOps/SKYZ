import bcrypt from 'bcrypt';

export class HashHelper {
  private static readonly SALT_ROUNDS = 10; // nombre de tours pour le sel

  // Hash un mot de passe
  static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.SALT_ROUNDS);
  }

  // Compare le mot de passe avec le hash
  static comparePassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
