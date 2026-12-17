export function notify(event, appointment) {
  const provider = process.env.EMAIL_PROVIDER || 'console';
  if (provider === 'console') {
    console.info(`[notifications:console] ${event} for ${appointment.reference}`);
    return { delivered: false, mode: 'console' };
  }
  console.warn(`[notifications] Provider "${provider}" is not configured; ${event} for ${appointment.reference} was not sent.`);
  return { delivered: false, mode: 'unconfigured' };
}
