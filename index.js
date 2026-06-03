import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Configuración de rutas obligatoria para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno desde el archivo .env
dotenv.config();

const app = express();

// Middlewares Globales
app.use(cors());
app.use(express.json());

// Servir la interfaz del Frontend de forma estática desde la carpeta public
app.use(express.static(path.join(__dirname, 'public')));

// Importación de rutas REST (En ES Modules es obligatorio incluir la extensión .js)
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';

// Enrutamiento de la API
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);

// Definición del puerto (una sola vez)
const PORT = process.env.PORT || 5000;

// Conexión única a la Base de Datos y arranque definitivo del servidor Express
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('🔗 Conexión exitosa a MongoDB Atlas');

        // El servidor Express empieza a escuchar solo si la BD conectó correctamente
        app.listen(PORT, () => {
            console.log(`🚀 Servidor backend ejecutándose con éxito en: http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ Error crítico de conexión a base de datos:', err);
    });