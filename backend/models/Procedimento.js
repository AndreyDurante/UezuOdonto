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
    duracaoMin: {
      type: Number,
      required: [true, 'Informe a duração do procedimento.'],
      min: [1, 'A duração deve ser maior que zero.'],
      validate: {
        validator: Number.isInteger,
        message: 'A duração deve ser um número inteiro de minutos.',
      },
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
