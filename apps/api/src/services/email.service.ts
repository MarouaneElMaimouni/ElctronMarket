import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import env from '../config/env';
import { logger } from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

const templatesDir = path.join(__dirname, '..', 'templates');

function loadTemplate(templateName: string, variables: Record<string, string>): string {
  const templatePath = path.join(templatesDir, `${templateName}.html`);
  let template = fs.readFileSync(templatePath, 'utf-8');
  Object.entries(variables).forEach(([key, value]) => {
    template = template.replace(new RegExp(`{{${key}}}`, 'g'), value);
  });
  return template;
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    if (env.SMTP_HOST && env.SMTP_USER) {
      transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    } else {
      transporter = nodemailer.createTransport({
        host: 'localhost',
        port: 1025,
        ignoreTLS: true,
      });
    }
  }
  return transporter;
}

async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const transport = getTransporter();
    await transport.sendMail({
      from: options.from || `Electron Marketplace <noreply@electronmarketplace.com>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return true;
  } catch (error) {
    logger.error('Failed to send email:', error);
    return false;
  }
}

export async function sendVerificationCodeEmail(email: string, code: string): Promise<boolean> {
  console.log(`\n========================================`);
  console.log(`📧 VERIFICATION CODE for ${email}: ${code}`);
  console.log(`========================================\n`);
  const html = loadTemplate('email-verification', {
    code,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: 'Votre code de vérification',
    html,
  });
}

export async function sendVerificationEmail(email: string, token: string): Promise<boolean> {
  const url = `${env.FRONTEND_URL}/verify-email?token=${token}`;
  const html = loadTemplate('email-verification', {
    verifyUrl: url,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: 'Vérifiez votre adresse email',
    html,
  });
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
  const url = `${env.FRONTEND_URL}/reset-password?token=${token}`;
  const html = loadTemplate('password-reset', {
    resetUrl: url,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: 'Réinitialisation de mot de passe',
    html,
  });
}

export async function sendOrderConfirmationEmail(email: string, orderNumber: string): Promise<boolean> {
  const url = `${env.FRONTEND_URL}/orders/${orderNumber}`;
  const html = loadTemplate('order-confirmation', {
    orderNumber,
    orderUrl: url,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: `Confirmation de commande #${orderNumber}`,
    html,
  });
}

export async function sendShippingUpdateEmail(email: string, orderNumber: string, trackingNumber: string): Promise<boolean> {
  const html = loadTemplate('shipping-update', {
    orderNumber,
    trackingNumber,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: `Mise à jour expédition #${orderNumber}`,
    html,
  });
}

export async function sendWelcomeEmail(email: string, firstName: string): Promise<boolean> {
  const html = loadTemplate('welcome', {
    firstName,
    year: new Date().getFullYear().toString(),
  });
  return sendEmail({
    to: email,
    subject: 'Bienvenue sur Electron Marketplace',
    html,
  });
}
