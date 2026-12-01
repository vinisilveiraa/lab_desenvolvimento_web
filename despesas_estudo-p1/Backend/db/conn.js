import mongoose from "mongoose";

async function main() {
    const databaseUrl = process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/Despesas';
    await mongoose.connect(databaseUrl);
    console.log('MongoDB Conectado')
}

main().catch((err) => {
    console.log(err);
});

export default mongoose;