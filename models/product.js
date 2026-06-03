import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    descripcion: { type: String, required: true },
    precio: { type: Number, required: true },
    stock: { type: Number, required: true },
    imagenUrl: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Product', ProductSchema);