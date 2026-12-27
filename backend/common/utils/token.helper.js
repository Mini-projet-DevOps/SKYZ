import { sign, verify } from 'jsonwebtoken';
export class TokenHelper {
    static generateAccessToken(payload, config) {
        return sign(payload, config.get('jwt.secret') || '', {
            expiresIn: config.get('jwt.expiresIn'),
        });
    }
    static generateRefreshToken(payload, config) {
        return sign(payload, config.get('jwt.refreshSecret') || '', {
            expiresIn: config.get('jwt.refreshExpiresIn'),
        });
    }
    static verifyAccessToken(token, config) {
        return verify(token, config.get('jwt.secret') || '');
    }
    static verifyRefreshToken(token, config) {
        return verify(token, config.get('jwt.refreshSecret') || '');
    }
}
//# sourceMappingURL=token.helper.js.map