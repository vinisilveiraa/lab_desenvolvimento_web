import jwt from "jsonwebtoken";

const UserMiddleware = (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({ message: "Não autenticado. Cookie de acesso não encontrado." });
        }

        const secret = process.env.JWT_SECRET || "sua_chave_secreta_muito_forte";
        const decoded = jwt.verify(token, secret);

        req.user = decoded;

        return next();

    } catch (error) {
        return res.status(403).json({ message: "Sessão inválida ou expirada." });
    }
}

export default UserMiddleware;