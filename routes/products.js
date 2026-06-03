import express from 'express';
import Product from '../models/Product.js';
import auth from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const productos = await Product.find();
        res.json(productos);
    } catch (err) {
        res.status(500).send('Error al consultar la base de datos');
    }
});

router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ msg: 'Acceso restringido: Requiere rol de Administrador' });
    }
    const { titulo, descripcion, precio, stock, imagenUrl } = req.body;
    try {
        const nuevoProducto = new Product({ titulo, descripcion, precio, stock, imagenUrl });
        await nuevoProducto.save();
        res.status(201).json(nuevoProducto);
    } catch (err) {
        res.status(500).send('Error al guardar el producto');
    }
});

export default router;