import prisma from "../lib/prisma.js";
import type { Request, Response } from "express";

export default class EcopontoController {
    static async Create(req: Request, res: Response) {
        console.log("BODY RECEBIDO:", req.body);

        try {
            const {
                nome,
                latitude,
                longitude,
                descricao,
                cep,
                logradouro,
                numero,
                bairro,
                cidade,
                uf
            } = req.body;
            //verificação dos dados obrigatórios

            if (!nome || !latitude || !longitude) {
                return res.status(400).json({ message: "Campos inválidos ou não preenchidos" });
            }

            const ecopontoData = {
                nome,
                latitude: String(latitude),
                longitude: String(longitude),
                descricao: descricao || null,
                cep: cep || null,
                logradouro: logradouro || null,
                numero: numero || null,
                bairro: bairro || null,
                cidade: cidade || null,
                uf: uf || null
            }

            const novoEcoponto = await prisma.ecoponto.create({
                data: ecopontoData,
            });

            return res.status(201).json({ message: "Ecoponto criado com sucesso", novoEcoponto });
        } catch (error) {
            return res.status(400).json({ message: "Erro na criação do Ecoponto", error });
        }

    }
    static async getEcopontos(req: Request, res: Response) {
        try {
            const ecopontos = await prisma.ecoponto.findMany({
                orderBy: { criadoEm: 'desc' },
                include: { lixeiras: true }
            })

            return res.status(200).json(ecopontos)
        } catch (error) {
            return res.status(400).json({ message: 'Erro ao buscar Ecopontos', error })
        }

    }

    static async getEcopontosMapa(req: Request, res: Response) {
        try {
            const ecopontos = await prisma.ecoponto.findMany({
                select: {
                    id: true,
                    nome: true,
                    latitude: true,
                    longitude: true,
                    descricao: true,
                    logradouro: true,
                    numero: true,
                    bairro: true,
                    nota: true,
                    lixeiras: {
                        select: {
                            id: true,
                            tipo: true,
                            volume_max: true,
                            nivel_cheio: true,
                        },
                    },
                },
            });

            const respostaMapa = ecopontos.map((eco) => {
                const lixeirasComTaxa = eco.lixeiras.map((lixeira) => {
                    const taxa =
                        lixeira.volume_max > 0
                            ? Number(((lixeira.nivel_cheio / lixeira.volume_max) * 100).toFixed(1))
                            : 0;

                    return {
                        ...lixeira,
                        taxaOcupacao: Math.min(100, Math.max(0, taxa)),
                    };
                });

                const ocupacaoMedia =
                    lixeirasComTaxa.length > 0
                        ? Number(
                            (
                                lixeirasComTaxa.reduce((acc, item) => acc + item.taxaOcupacao, 0) /
                                lixeirasComTaxa.length
                            ).toFixed(1)
                        )
                        : 0;

                const enderecoCurto = [
                    [eco.logradouro, eco.numero].filter(Boolean).join(", "),
                    eco.bairro,
                ]
                    .filter(Boolean)
                    .join(" - ");

                return {
                    id: eco.id,
                    nome: eco.nome,
                    latitude: eco.latitude,
                    longitude: eco.longitude,
                    descricao: eco.descricao,
                    enderecoCurto,
                    nota: eco.nota,
                    ocupacaoMedia,
                    lixeiras: lixeirasComTaxa,
                };
            });

            return res.status(200).json(respostaMapa);

        } catch (error) {
            return res.status(400).json({ message: 'Erro ao buscar Ecopontos', error })
        }
    }
}