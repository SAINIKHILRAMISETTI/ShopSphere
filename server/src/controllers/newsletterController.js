import sendEmail from '../utils/sendEmail.js';

const subscribers = new Set();

export const subscribe = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  subscribers.add(email.toLowerCase());

  try {
    await sendEmail({
      email,
      subject: 'Welcome to ShopSphere Newsletter',
      html: '<h1>Thank you for subscribing!</h1><p>Stay tuned for exclusive deals and updates.</p>',
    });
  } catch {
    // Continue even if email fails
  }

  res.status(200).json({ success: true, message: 'Successfully subscribed' });
};
