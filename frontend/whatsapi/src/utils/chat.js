export const estaBloqueado = (chat) =>
  chat?.esta_bloqueado === true || Number(chat?.esta_bloqueado) === 1;