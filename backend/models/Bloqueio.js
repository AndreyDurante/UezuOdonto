import mongoose from 'mongoose';

const bloqueioSchema = new mongoose.Schema(
  {
    dentistaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dentista',
      required: [true, 'Informe o dentista do bloqueio.'],
      index: true,
    },
    inicio: {
      type: Date,
      required: [true, 'Informe o início do bloqueio.'],
    },
    fim: {
      type: Date,
      required: [true, 'Informe o fim do bloqueio.'],
    },
    motivo: {
      type: String,
      required: [true, 'Informe o motivo do bloqueio.'],
      trim: true,
    },
  },
  { versionKey: false },
);

const Bloqueio = mongoose.model('Bloqueio', bloqueioSchema);

export default Bloqueio;
