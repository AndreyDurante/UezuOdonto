import mongoose from 'mongoose';

const dentistaSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'Informe o nome do dentista.'], trim: true },
    cro: { type: String, required: [true, 'Informe o CRO do dentista.'], trim: true, unique: true },
    descricao: { type: String, required: [true, 'Informe a descrição do dentista.'], trim: true },
    especialidades: { type: [{ type: String, trim: true }], default: [] },
    ativo: { type: Boolean, default: true },
  },
  { versionKey: false },
);

const Dentista = mongoose.model('Dentista', dentistaSchema);
export default Dentista;
