import bcrypt from 'bcryptjs';

async function lerSenha() {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Execute este script em um terminal interativo para informar a senha sem exibi-la.');
  }

  process.stdout.write('Nova senha do administrador (mínimo 12 caracteres): ');
  process.stdin.setEncoding('utf8');
  process.stdin.setRawMode(true);
  process.stdin.resume();

  return new Promise((resolve, reject) => {
    let senha = '';

    function finalizar() {
      process.stdin.removeListener('data', receberTecla);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
    }

    function receberTecla(tecla) {
      if (tecla === '\u0003') {
        finalizar();
        reject(new Error('Geração cancelada.'));
        return;
      }
      if (tecla === '\r' || tecla === '\n') {
        finalizar();
        resolve(senha);
        return;
      }
      if (tecla === '\u007f' || tecla === '\b') {
        if (senha.length > 0) {
          senha = senha.slice(0, -1);
          process.stdout.write('\b \b');
        }
        return;
      }
      if (tecla >= ' ' && tecla !== '\u007f') {
        senha += tecla;
        process.stdout.write('*');
      }
    }

    process.stdin.on('data', receberTecla);
  });
}

try {
  const senha = await lerSenha();
  if (senha.length < 12) throw new Error('A senha precisa ter pelo menos 12 caracteres.');
  if (Buffer.byteLength(senha, 'utf8') > 72) {
    throw new Error('A senha precisa ter no máximo 72 bytes para compatibilidade com bcrypt.');
  }

  const hash = await bcrypt.hash(senha, 12);
  process.stdout.write(`${hash}\n`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
