import mongoose from 'mongoose';

const expedienteSchema = new mongoose.Schema(
  {
    // Convenção de Date#getDay(): 0 = domingo, 6 = sábado.
    diaSemana: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
      validate: {
        validator: Number.isInteger,
        message: 'O dia da semana deve ser um número inteiro entre 0 e 6.',
      },
    },
    inicio: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Use o formato HH:mm.'],
    },
    fim: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Use o formato HH:mm.'],
    },
  },
  { _id: false },
);

const dentistaSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, 'Informe o nome do dentista.'],
      trim: true,
    },
    cro: {
      type: String,
      required: [true, 'Informe o CRO do dentista.'],
      trim: true,
      unique: true,
    },
    descricao: {
      type: String,
      required: [true, 'Informe a descrição do dentista.'],
      trim: true,
    },
    especialidades: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    expediente: {
      type: [expedienteSchema],
      default: [],
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  { versionKey: false },
);

const Dentista = mongoose.model('Dentista', dentistaSchema);

export default Dentista;
