import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create a transporter using your email service (e.g., Gmail, SendGrid, etc.)
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Sends an order confirmation email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.customerName - Customer's name
 * @param {string} options.orderId - Order ID
 * @param {Array} options.items - Array of order items
 * @param {number} options.totalAmount - Total order amount
 * @param {string} options.paymentMethod - Payment method used
 * @returns {Promise<Object>} - Result of the email sending operation
 */
const sendOrderConfirmationEmail = async ({
  to,
  customerName,
  orderId,
  items,
  totalAmount,
  paymentMethod = 'Razorpay',
}) => {
  try {
    if (!to) {
      console.error('No recipient email provided');
      return { success: false, message: 'No recipient email provided' };
    }

    // Format order items for the email
    const itemsHtml = items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Your Store'}" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Order Confirmation - #${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Thank you for your order!</h2>
          <p>Hello ${customerName},</p>
          <p>Your order has been received and is being processed. Here are your order details:</p>
          
          <h3 style="margin-top: 20px; color: #333;">Order #${orderId}</h3>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr>
                <th style="text-align: left; padding: 8px; background-color: #f2f2f2; border-bottom: 2px solid #ddd;">Item</th>
                <th style="text-align: center; padding: 8px; background-color: #f2f2f2; border-bottom: 2px solid #ddd;">Qty</th>
                <th style="text-align: right; padding: 8px; background-color: #f2f2f2; border-bottom: 2px solid #ddd;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td colspan="2" style="text-align: right; padding: 8px; border-top: 2px solid #ddd; font-weight: bold;">Total:</td>
                <td style="text-align: right; padding: 8px; border-top: 2px solid #ddd; font-weight: bold;">₹${totalAmount.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
          
          <p><strong>Payment Method:</strong> ${paymentMethod}</p>
          <p><strong>Payment Status:</strong> Successfully Paid</p>
          
          <p style="margin-top: 30px;">
            You can check the status of your order by visiting our website or contacting our support team.
          </p>
          
          <p>Thank you for shopping with us!</p>
          <p>Best regards,<br>${process.env.EMAIL_FROM_NAME || 'Your Store Team'}</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

export { sendOrderConfirmationEmail };
