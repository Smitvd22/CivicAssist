const twilio = require('twilio');

class WhatsAppService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
    
    if (this.accountSid && this.authToken) {
      this.client = twilio(this.accountSid, this.authToken);
    } else {
      console.warn('Twilio credentials not found. WhatsApp messaging is disabled.');
    }
  }

  /**
   * Formats a phone number to the whatsapp:+XXXXXXXXXXX format Twilio expects.
   * Handles cases where the number may already have 'whatsapp:' prefix or missing '+'.
   */
  _formatNumber(number) {
    // Strip any existing 'whatsapp:' prefix first to avoid doubling
    let cleaned = number.replace(/^whatsapp:/i, '').trim();
    // Ensure country code prefix
    if (!cleaned.startsWith('+')) {
      cleaned = '+' + cleaned;
    }
    return `whatsapp:${cleaned}`;
  }

  /**
   * Sends a WhatsApp message via Twilio.
   * Includes a small delay to avoid sandbox rate limiting.
   */
  async sendMessage(to, message) {
    if (!this.client) {
      console.warn(`Attempted to send message to ${to}, but Twilio is not configured.`);
      return false;
    }

    try {
      const formattedTo = this._formatNumber(to);
      
      // Truncate message if it's too long for WhatsApp (max 1600 chars)
      const truncatedMessage = message.length > 1600 
        ? message.substring(0, 1580) + '\n\n... (truncated)'
        : message;
      
      const response = await this.client.messages.create({
        body: truncatedMessage,
        from: this.fromNumber,
        to: formattedTo
      });
      
      console.log(`WhatsApp message sent to ${formattedTo}. SID: ${response.sid}, Status: ${response.status}`);
      
      // Small delay to avoid Twilio sandbox rate limiting
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      return true;
    } catch (error) {
      console.error(`Failed to send WhatsApp message to ${to}:`, error.message);
      return false;
    }
  }
}

module.exports = new WhatsAppService();
