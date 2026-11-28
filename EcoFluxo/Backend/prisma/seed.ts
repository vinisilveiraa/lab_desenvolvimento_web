import { Perfil, Tipo } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import prisma from "../lib/prisma.js";

// Ajuste os valores de Tipo conforme o seu enum no schema.prisma
// (ex.: Tipo.PAPEL, Tipo.PLASTICO, Tipo.VIDRO, Tipo.METAL, Tipo.ORGANICO)
const tiposDisponiveis = Object.values(Tipo);
const tipoAlternativo = (indice: number) =>
  tiposDisponiveis[indice % tiposDisponiveis.length];

const ecopontosJau = [
  {
    nome: "Ecoponto Centro",
    latitude: "-22.29751",
    longitude: "-48.56124",
    descricao: "Recebe recicláveis limpos, papelão, plásticos e pequenos eletrônicos.",
    cep: "17202-040",
    logradouro: "Rua Saldanha Marinho",
    numero: "450",
    bairro: "Centro",
    cidade: "Jaú",
    uf: "SP",
    nota: 5,
    lixeiras: [
      { uuid_sensor: "SENS-JAU-001", tipo: tipoAlternativo(0), volume_max: 200, nivel_cheio: 50 },  // 25%
      { uuid_sensor: "SENS-JAU-002", tipo: tipoAlternativo(1), volume_max: 200, nivel_cheio: 130 }, // 65%
      { uuid_sensor: "SENS-JAU-003", tipo: tipoAlternativo(2), volume_max: 150, nivel_cheio: 135 }, // 90%
    ],
  },
  {
    nome: "Ecoponto Vila Nova",
    latitude: "-22.29928",
    longitude: "-48.56648",
    descricao: "Ponto de descarte para resíduos secos, vidros e óleo de cozinha usado.",
    cep: "17205-010",
    logradouro: "Rua Quintino Bocaiúva",
    numero: "820",
    bairro: "Vila Nova",
    cidade: "Jaú",
    uf: "SP",
    nota: 4,
    lixeiras: [
      { uuid_sensor: "SENS-JAU-004", tipo: tipoAlternativo(0), volume_max: 240, nivel_cheio: 96 },  // 40%
      { uuid_sensor: "SENS-JAU-005", tipo: tipoAlternativo(1), volume_max: 240, nivel_cheio: 192 }, // 80%
    ],
  },
  {
    nome: "Ecoponto Jardim Nova Jaú",
    latitude: "-22.31204",
    longitude: "-48.58186",
    descricao: "Coleta seletiva e apoio ao descarte consciente de materiais recicláveis.",
    cep: "17207-300",
    logradouro: "Avenida João Chamma",
    numero: "1120",
    bairro: "Jardim Nova Jaú",
    cidade: "Jaú",
    uf: "SP",
    nota: 4,
    lixeiras: [
      { uuid_sensor: "SENS-JAU-006", tipo: tipoAlternativo(0), volume_max: 200, nivel_cheio: 20 },  // 10%
      { uuid_sensor: "SENS-JAU-007", tipo: tipoAlternativo(2), volume_max: 200, nivel_cheio: 110 }, // 55%
    ],
  },
  {
    nome: "Ecoponto Região Oeste / Unimed",
    latitude: "-22.30507",
    longitude: "-48.59424",
    descricao: "Ecoponto regional com lixeiras inteligentes monitoradas por sensores.",
    cep: "17208-000",
    logradouro: "Avenida Totó Pacheco",
    numero: "1540",
    bairro: "Jardim Padre Augusto Sani",
    cidade: "Jaú",
    uf: "SP",
    nota: 5,
    lixeiras: [
      { uuid_sensor: "SENS-JAU-008", tipo: tipoAlternativo(0), volume_max: 300, nivel_cheio: 255 }, // 85%
      { uuid_sensor: "SENS-JAU-009", tipo: tipoAlternativo(1), volume_max: 300, nivel_cheio: 150 }, // 50%
      { uuid_sensor: "SENS-JAU-010", tipo: tipoAlternativo(2), volume_max: 200, nivel_cheio: 60 },  // 30%
    ],
  },
];

async function main() {
  console.log("Iniciando o seed...");

  const emailGestor = "gestor@gmail.com";
  const senhaPura = "12345";
  const emailMorador = "morador@gmail.com";
  const senhaMPura = "12345";

  const usuarioExistente = await prisma.usuario.findUnique({
    where: { email: emailGestor },
  });
  const moradorExistente = await prisma.usuario.findUnique({
    where: { email: emailMorador },
  });

  if (!usuarioExistente) {
    const senhaHash = await hash(senhaPura);
    const gestor = await prisma.usuario.create({
      data: {
        nome: "Gestor EcoFluxo",
        email: emailGestor,
        senha: senhaHash,
        perfil: Perfil.GESTOR,
      },
    });
    console.log(`Gestor criado com sucesso! E-mail: ${gestor.email}`);
  } else {
    console.log("O usuário gestor já existe no banco de dados.");
  }

  if (!moradorExistente) {
    const senhaMHash = await hash(senhaMPura);
    const morador = await prisma.usuario.create({
      data: {
        nome: "Morador EcoFluxo",
        email: emailMorador,
        senha: senhaMHash,
        perfil: Perfil.MORADOR,
      },
    });
    console.log(`Morador criado com sucesso! E-mail: ${morador.email}`);
  } else {
    console.log("O usuário morador já existe no banco de dados.");
  }

  for (const ponto of ecopontosJau) {
    const { lixeiras, ...dadosEcoponto } = ponto;

    const existente = await prisma.ecoponto.findFirst({
      where: { nome: dadosEcoponto.nome, cidade: dadosEcoponto.cidade },
      include: { lixeiras: true },
    });

    if (!existente) {
      const criado = await prisma.ecoponto.create({
        data: {
          ...dadosEcoponto,
          lixeiras: {
            create: lixeiras,
          },
        },
        include: { lixeiras: true },
      });
      console.log(
        `Ecoponto criado: ${criado.nome} (${criado.lixeiras.length} lixeiras)`
      );
    } else if (existente.lixeiras.length === 0 && lixeiras.length > 0) {

      // se o ecoponto já existia sem lixeiras de um seed anterior, adiciona as lixeiras
      await prisma.lixeira.createMany({
        data: lixeiras.map((l) => ({
          ...l,
          ecoponto_id: existente.id,
        })),
      });
      console.log(
        `Lixeiras adicionadas ao ecoponto existente: ${existente.nome} (${lixeiras.length} lixeiras)`
      );
    } else {
      console.log(
        `Ecoponto já existe: ${existente.nome} (${existente.lixeiras.length} lixeira(s))`
      );
    }
  }

  console.log("Seed concluído!");
}

main()
  .catch((e) => {
    console.error("Erro ao executar o seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });