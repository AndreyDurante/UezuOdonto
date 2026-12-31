import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bcryptHashRegex = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const dummyPasswordHash = await bcrypt.hash('invalid-admin-password-comparison', 10);

export function assertJwtSecret() {
  if (typeof process.env.JWT_SECRET !== 'string' || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET precisa estar definido com pelo menos 32 caracteres.');
  }
}

export function assertFallbackAdminConfig() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  if (!email || !emailRegex.test(email)) {
    throw new Error('ADMIN_EMAIL precisa conter um e-mail válido para autenticação sem MongoDB.');
  }
  if (!passwordHash || !bcryptHashRegex.test(passwordHash)) {
    throw new Error('ADMIN_PASSWORD_HASH precisa conter um hash bcrypt válido para autenticação sem MongoDB.');
  }
}

export async function verificarCredenciaisAdmin(emailInformado, senhaInformada) {
  let emailAdmin;
  let hashAdmin;

  if (mongoose.connection.readyState === 1) {
    const admin = await Admin.findOne({}).select('+senhaHash');
    emailAdmin = admin?.email?.toLowerCase();
    hashAdmin = admin?.senhaHash;
  } else {
    emailAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    hashAdmin = process.env.ADMIN_PASSWORD_HASH?.trim();
  }

  const emailCorreto = Boolean(emailAdmin) && emailInformado === emailAdmin;
  const hashComparacao = hashAdmin && bcryptHashRegex.test(hashAdmin) ? hashAdmin : dummyPasswordHash;
  const senhaCorreta = await bcrypt.compare(senhaInformada, hashComparacao);

  return emailCorreto && Boolean(hashAdmin) && senhaCorreta ? emailAdmin : null;
}
