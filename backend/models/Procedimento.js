import mongoose from 'mongoose';

const procedimentoSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, 'Informe o nome do procedimento.'],
      trim: true,
    },
    descricao: {
      type: String,
      required: [true, 'Informe a descrição do procedimento.'],
      trim: true,
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  { versionKey: false },
);

const Procedimento = mongoose.model('Procedimento', procedimentoSchema);

export default Procedimento;
