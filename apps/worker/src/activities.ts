export async function sendEmailActivity(input: { to: string; subject: string; body: string }) {
  console.log('Mock send email', input);
  return {
    success: true,
    messageId: `msg_${Date.now()}`,
    timestamp: Date.now()
  };
}
