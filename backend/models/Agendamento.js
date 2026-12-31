import mongoose from 'mongoose';
import { statusAgendamento } from '../config/transicoesAgendamento.js';

const pacienteSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, 'Informe o nome do paciente.'],
      trim: true,
    },
    telefone: {
      type: String,
      required: [true, 'Informe o telefone do paciente.'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
    },
  },
  { _id: false },
);

const agendamentoSchema = new mongoose.Schema(
  {
    dentistaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dentista',
      required: [true, 'O agendamento deve ter um dentista atribuído.'],
      index: true,
    },
    procedimentoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Procedimento',
      required: [true, 'Informe o procedimento do agendamento.'],
    },
    // Cópia da duração no momento da solicitação, preservada se o catálogo mudar.
    duracaoMin: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'A duração deve ser um número inteiro de minutos.',
      },
    },
    paciente: {
      type: pacienteSchema,
      required: true,
    },
    inicio: {
      type: Date,
      required: [true, 'Informe o início do agendamento.'],
    },
    fim: {
      type: Date,
      required: [true, 'Informe o fim do agendamento.'],
    },
    // Inícios dos blocos de 30 minutos usados pelo índice contra reserva dupla.
    slots: {
      type: [{ type: Date, required: true }],
      required: true,
      validate: {
        validator: (slots) => slots.length > 0,
        message: 'O agendamento precisa ocupar ao menos um bloco de horário.',
      },
    },
    status: {
      type: String,
      enum: statusAgendamento,
      default: 'pendente',
      required: true,
    },
    ocupaAgenda: {
      type: Boolean,
      default: true,
      required: true,
    },
    observacoes: {
      type: String,
      trim: true,
      default: '',
    },
    consentimentoEm: {
      type: Date,
      required: [true, 'Registre o aceite informado no formulário.'],
    },
    criadoEm: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  { versionKey: false },
);

agendamentoSchema.pre('validate', function sincronizarOcupacaoAgenda() {
  this.ocupaAgenda = !['recusado', 'cancelado'].includes(this.status);
});

agendamentoSchema.pre(
  ['findOneAndUpdate', 'updateOne'],
  function sincronizarOcupacaoEmAtualizacao() {
    const update = this.getUpdate();
    const status = update?.$set?.status ?? update?.status;

    if (status !== undefined) {
      const ocupaAgenda = !['recusado', 'cancelado'].includes(status);

      if (update.$set) {
        update.$set.ocupaAgenda = ocupaAgenda;
      } else {
        update.ocupaAgenda = ocupaAgenda;
      }

      this.setUpdate(update);
    }
  },
);

agendamentoSchema.index(
  { dentistaId: 1, slots: 1 },
  {
    unique: true,
    partialFilterExpression: { ocupaAgenda: true },
    name: 'dentista_slot_ativo_unico',
  },
);

const Agendamento = mongoose.model('Agendamento', agendamentoSchema);

export default Agendamento;
