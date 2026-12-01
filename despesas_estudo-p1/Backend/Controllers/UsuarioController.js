
import Usuario from "../Models/Usuario.js";
import Familia from "../Models/Familia.js";
import { hash, verify } from "@node-rs/argon2";

const JWT_SECRET = process.env.JWT_SECRET || "sua_chave_secreta_muito_forte";
const JWT_EXPIRATION_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_EXPIRATION_HOURS = 1;

import jwt from "jsonwebtoken";
import crypto from "crypto";

export default class UsuarioController {

    static async getAll(req, res) {
        try {
            const users = await Usuario.find({});
            return res.status(200).json({ users });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao buscar usuários.", error });
        }
    }

    static async Create(req, res) {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(422).json({ message: "Há dados obrigatorios faltando" });
        }

        try {
            const hashPassword = await hash(senha);

            const usuario = new Usuario({
                nome, email, senha: hashPassword
            });

            const novoUsuario = await usuario.save();

            return res.status(200).json({ message: "Usuario inserido com sucesso", novoUsuario });

        } catch (error) {
            console.log(error)

            if (error.code === 11000) {
                return res.status(400).json({ message: "O e-mail fornecido já está em uso." });
            }
            return res.status(500).json({ message: "Erro ao registrar usuário", error });
        }
    };

    static async Login(req, res) {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ message: 'Dados invalidos' });
        }

        try {
            const usuario = await Usuario.findOne({ email }).select("+senha");

            if (!usuario || !usuario.senha) {
                return res.status(400).json({ message: "Credenciais Invalidas" });
            }

            const checkSenha = await verify(usuario.senha, senha)

            if (!checkSenha) {
                return res.status(400).json({ message: "Credenciais Invalidas" });
            }

            const tokenPayload = {
                id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
            };

            const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "1h" });

            res.cookie("token", token, {
                httpOnly: true,
                secure: false,
                sameSite: "lax",
                maxAge: JWT_EXPIRATION_MS || 3600000
            });

            return res.status(200).json({
                message: "Login realizado com sucesso",
                usuario: {
                    id: usuario._id,
                    nome: usuario.nome,
                    email: usuario.email
                },
                token
            });

        } catch (error) {
            console.error("Erro no login:", error);
            return res.status(500).json({ message: "Problema no Login", error });
        }
    }

    static async Logout(req, res) {
        try {
            res.clearCookie("token", {
                httpOnly: true,
                secure: false,
                sameSite: 'lax'
            });

            return res.status(200).json({ message: "Logout realizado com sucesso" });
        } catch (error) {
            return res.status(500).json({ message: "Erro ao realizar logout", error });
        }
    };

    static async Profile(req, res) {
        try {
            const userToken = req.user;

            if (!userToken) {
                return res.status(401).json({ message: 'Não autenticado' });
            }

            const userId = userToken.id || userToken._id;
            const dadosUsuario = await Usuario.findById(userId);

            if (!dadosUsuario) {
                return res.status(404).json({ message: 'Usuário não encontrado' });
            }

            return res.status(200).json({ usuario: dadosUsuario });

        } catch (error) {
            console.error("Erro no Profile:", error);
            return res.status(500).json({ message: "Erro ao buscar usuário", error: error.message });
        }
    }

    static async joinFamilia(req, res) {
        const { familiaId } = req.body;
        const userId = req.user.id;

        try {
            const familia = await Familia.findOne({ _id: familiaId });

            if (!familia) {
                return res.status(404).json({ message: "Familia não existente" });
            }

            const user = await Usuario.findByIdAndUpdate(
                userId,
                { familia: familiaId },
                { returnDocument: 'after', runValidators: true }
            );

            return res.status(200).json({ message: "Usuario entrou na familia com sucesso" });

        } catch (error) {
            return res.status(500).json({ message: "Erro ao entrar na familia", error: error.message });
        }
    }

    static async leaveFamilia(req, res) {
        const userId = req.user.id;

        try {
            const user = await Usuario.findByIdAndUpdate(
                userId,
                { familia: null },
                { returnDocument: 'after', runValidators: true }
            );

            return res.status(200).json({ message: "Usuario saiu da familia com sucesso" });

        } catch (error) {
            return res.status(500).json({ message: "Erro ao sair da familia", error: error.message });
        }
    }

}