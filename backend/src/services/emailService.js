import nodemailer from 'nodemailer';
import { emailConfig } from '../config/email.js';

function createTransporter() {
  return nodemailer.createTransport({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: false,
    auth: {
      user: emailConfig.user,
      pass: emailConfig.pass,
    },
  });
}

async function sendAvailabilityEmail(toEmail, availableFilaments) {
  const transporter = createTransporter();

  const filamentList = availableFilaments
    .map(f => `- ${f.name}`)
    .join('\n');

  const count = availableFilaments.length;

  const mailOptions = {
    from: emailConfig.user,
    to: toEmail,
    subject: `Bambu Filament Alert: ${count} of your preferred filaments are now available!`,
    text: `
Great news! ${count} of your preferred filaments are now in stock at the Bambu Lab store:

${filamentList}

Check them out at: https://eu.store.bambulab.com/

This is an automated notification from your Bambu Filament Tracker.
    `.trim(),
    html: `
      <h2>Bambu Filament Stock Alert</h2>
      <p>Great news! <strong>${count}</strong> of your preferred filaments are now in stock:</p>
      <ul>
        ${availableFilaments.map(f => `<li>${f.name}</li>`).join('')}
      </ul>
      <p><a href="https://eu.store.bambulab.com/">Visit the Bambu Lab Store</a></p>
      <hr>
      <p style="color: #666; font-size: 12px;">This is an automated notification from your Bambu Filament Tracker.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`Email sent to ${toEmail} for ${count} filaments`);
}

async function sendTestEmail(toEmail) {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: emailConfig.user,
    to: toEmail,
    subject: 'Bambu Filament Tracker - Test Email',
    text: 'This is a test email from your Bambu Filament Tracker.',
    html: '<p>This is a test email from your Bambu Filament Tracker.</p>',
  });
}

export { sendAvailabilityEmail, sendTestEmail };