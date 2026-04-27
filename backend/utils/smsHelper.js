import twilio from 'twilio';

export const sendSMS = async (options) => {
  const { phone, message } = options;
  
  // Real SMS logic via Twilio or similar
  const accountSid = process.env.SMS_ACCOUNT_SID || process.env.SMS_API_KEY;
  const authToken = process.env.SMS_AUTH_TOKEN;
  const fromNumber = process.env.SMS_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('SMS API keys missing. Check SMS_ACCOUNT_SID in .env.');
  }

  const client = twilio(accountSid, authToken);
  
  const response = await client.messages.create({
    body: message,
    from: fromNumber,
    to: phone
  });

  console.log(`📱 SMS actually dispatched via Twilio to ${phone}: ${response.sid}`);
  return { success: true, message: 'SMS dispatched successfully' };
};
