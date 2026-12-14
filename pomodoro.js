// Cálculo puro do tempo restante do Pomodoro a partir de um prazo absoluto.
export function getPomodoroRemainingSeconds(endAt, now = Date.now()) {
  if (!Number.isFinite(endAt) || !Number.isFinite(now)) {
    throw new TypeError("Informe um horário final e um horário atual válidos.");
  }
  return Math.max(0, Math.ceil((endAt - now) / 1000));
}
