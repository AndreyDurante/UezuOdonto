import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Informe o e-mail do administrador.'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Informe um e-mail válido.'],
    },
    senhaHash: {
      type: String,
      required: [true, 'Informe o hash da senha do administrador.'],
      select: false,
    },
  },
  { versionKey: false },
);

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
