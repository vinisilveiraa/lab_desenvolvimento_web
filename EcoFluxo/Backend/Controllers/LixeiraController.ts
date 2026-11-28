import prisma from "../lib/prisma.js";
import type { Request, Response } from "express";

export default class LixeiraController {
    static async Create(req: Request, res: Response) {
        try {
            const {
                uuid_sensor,
                tipo,
                volume_max,
                nivel_cheio,
                ecoponto_id,
            } = req.body;
            //verificação dos dados obrigatórios

            if (!uuid_sensor || !tipo || !volume_max || !nivel_cheio || !ecoponto_id) {
                return res.status(400).json({ message: "Campos inválidos ou não preenchidos" });
            }

            const validTypes = ['PLASTICO', 'VIDRO', 'PAPEL', 'METAL', 'ORGANICO',];
            const formattedTipo = tipo.toUpperCase();

            if (!validTypes.includes(formattedTipo)) {
                return res.status(400).json({ message: "Tipo de lixeira inválido" });
            }

            const lixeiraData = {
                uuid_sensor,
                tipo: formattedTipo,
                volume_max: Number(volume_max),
                nivel_cheio: Number(nivel_cheio),
                ecoponto_id: Number(ecoponto_id)
            }

            const novaLixeira = await prisma.lixeira.create({
                data: lixeiraData
            });

            return res.status(201).json({ message: "Lixeira criada com sucesso", novaLixeira });
        } catch (error) {
            return res.status(400).json({ message: "Erro na criação do Lixeira", error });
        }

    }

    static async getLixeiras(req: Request, res: Response) {
        try {
            const lixeiras = await prisma.lixeira.findMany({
                orderBy: { criadoEm: 'desc' },
                include: { notificacoes: true, ecoponto: true }
            })

            return res.status(200).json(lixeiras)
        } catch (error) {
            return res.status(400).json({ message: 'Erro ao buscar Lixeiras', error })
        }
    }

    static async getLixeirasCriticas(req: Request, res: Response) {
        try {
            const lixeiras = await prisma.lixeira.findMany({
                select: {
                    id: true,
                    uuid_sensor: true,
                    tipo: true,
                    volume_max: true,
                    nivel_cheio: true,
                    ecoponto: {
                        select: {
                            id: true,
                            nome: true,
                            bairro: true,
                        },
                    },
                },
            });

            const criticas = lixeiras
                .map((lixeira) => {
                    const taxaBruta =
                        lixeira.volume_max > 0
                            ? (lixeira.nivel_cheio / lixeira.volume_max) * 100
                            : 0;

                    const taxaOcupacao = Number(Math.min(100, Math.max(0, taxaBruta)).toFixed(1));

                    return {
                        id: lixeira.id,
                        uuid_sensor: lixeira.uuid_sensor,
                        tipo: lixeira.tipo,
                        volume_max: lixeira.volume_max,
                        nivel_cheio: lixeira.nivel_cheio,
                        taxaOcupacao,
                        ecopontoNome: lixeira.ecoponto.nome,
                        ecopontoBairro: lixeira.ecoponto.bairro,
                    };
                })
                .sort((a, b) => b.taxaOcupacao - a.taxaOcupacao)
                .slice(0, 5);

            return res.status(200).json(criticas);
        } catch (error) {
            return res.status(400).json({ message: 'Erro ao buscar Lixeiras', error })
        }

    }

}