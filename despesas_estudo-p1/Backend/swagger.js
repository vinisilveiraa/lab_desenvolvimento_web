import swaggerAutogen from "swagger-autogen";

const doc = {
    info: {
        title: 'API Despesas',
        description: 'Documentação para a geração automática dos testes'
    },
    host: 'localhost:5000',
    basePath: '/Despesas'
}

const outputFile = './swagger-output.json';

const endpointsFiles = [
    './Routes/routesDespesa.js',
    './Routes/routesUsuario.js',
    './Routes/routesCategoria.js',
    './Routes/routesFamilia.js',
    './Routes/routesChat.js'
];

swaggerAutogen()(outputFile, endpointsFiles, doc);