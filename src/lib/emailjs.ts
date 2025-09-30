import emailjs from '@emailjs/browser';

// Initialize EmailJS
emailjs.init("v4c3QADI5DMjlFyHn");

export const sendEmail = async (templateParams: any) => {
  try {
    console.log('Sending email with params:', templateParams);
    const response = await emailjs.send(
      'service_k9iwj5h',
      'template_qy0kdqx',
      templateParams
    );
    console.log('Email sent successfully:', response);
    return response;
  } catch (error) {
    console.error('Email send failed:', error);
    throw error;
  }
};

export const sendWelcomeEmail = async (name: string, email: string) => {
  try {
    const templateParams = {
      to_email: email,
      to_name: name,
      from_name: 'Agronova Team',
      subject: 'Welcome to Agronova Platform!',
      message: `Dear ${name},\n\nThank you for creating your account on the Agronova Platform. We're excited to have you join our learning community.\n\nWarm regards,\nThe Agronova Team`
    };
    
    const response = await emailjs.send(
      'service_k9iwj5h',
      'template_qy0kdqx',
      templateParams
    );
    console.log('Welcome email sent successfully:', response);
    return response;
  } catch (error) {
    console.error('Welcome email send failed:', error);
    // Don't throw error to prevent signup failure
  }
};