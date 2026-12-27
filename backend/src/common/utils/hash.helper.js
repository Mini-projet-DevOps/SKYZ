import bcrypt from 'bcrypt';
export class HashHelper {
    static SALT_ROUNDS = 10;
    static async hashPassword(password) {
        return await bcrypt.hash(password, this.SALT_ROUNDS);
    }
    static comparePassword(password, hashedPassword) {
        return bcrypt.compare(password, hashedPassword);
    }
}
//# sourceMappingURL=hash.helper.js.map