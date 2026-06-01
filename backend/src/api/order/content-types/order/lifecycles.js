/* ==========================================================================
   Craftera Order Lifecycles Hook
   ========================================================================== */

module.exports = {
  async afterCreate(event) {
    const { result } = event;
    
    try {
      // 1. Fetch API Configuration Single Type details
      const config = await strapi.entityService.findMany('api::api-configuration.api-configuration');
      if (!config) {
        console.log('[Order Lifecycle] No API Configuration found. Skipping automatic notifications.');
        return;
      }
      
      // 2. Trigger Email confirmation via Resend if apiKey is set
      if (config.resendApiKey && result.customerEmail) {
        await sendEmailViaResend(config, result);
      }
      
      // 3. Trigger SMS confirmation via Greenweb SMS if gatewayToken is set
      if (config.smsGatewayToken && result.customerPhone) {
        await sendSmsViaGreenweb(config, result);
      }
    } catch (err) {
      console.error('[Order Lifecycle] Error triggering post-order notifications:', err);
    }
  }
};

/**
 * Sends a transactional confirmation email using Resend API
 */
async function sendEmailViaResend(config, order) {
  const url = 'https://api.resend.com/emails';
  
  // Build clean HTML table of purchased items
  let itemsHtml = '<ul style="margin: 0; padding-left: 20px; line-height: 1.6; color: #4A4A4A;">';
  if (Array.isArray(order.items)) {
    order.items.forEach(item => {
      const specs = [];
      if (item.options?.size) specs.push(item.options.size);
      if (item.options?.color) specs.push(item.options.color);
      const specText = specs.length > 0 ? ` (${specs.join(', ')})` : '';
      itemsHtml += `<li><strong>${item.name}</strong> x ${item.quantity}${specText}</li>`;
    });
  } else {
    itemsHtml += `<li>Handcrafted items - Details inside Craftera dashboard</li>`;
  }
  itemsHtml += '</ul>';

  const body = {
    from: `Craftera <${config.resendSenderEmail || 'order@craftera.bd'}>`,
    to: order.customerEmail,
    subject: `Craftera Order Confirmation - ${order.orderRef}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #EAEAEA; background-color: #FAF9F6; border-radius: 8px;">
        <h2 style="font-family: 'Playfair Display', Georgia, serif; border-bottom: 1px solid #E6E4DC; padding-bottom: 15px; color: #1A1A1A; margin-top: 0; letter-spacing: 0.1em; font-weight: 500;">CRAFTERA</h2>
        <p style="color: #4A4A4A; font-size: 1rem; line-height: 1.6;">Dear ${order.customerName},</p>
        <p style="color: #4A4A4A; font-size: 1rem; line-height: 1.6;">Thank you for your order. We have successfully received your request and our logistics representatives are processing it.</p>
        
        <div style="background-color: #FFFFFF; padding: 20px; border: 1px solid #E6E4DC; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0 0 10px 0; color: #1A1A1A;"><strong>Order Reference:</strong> <span style="font-family: monospace; font-size: 1.1rem; color: #8A9A86;">${order.orderRef}</span></p>
          <p style="margin: 0 0 15px 0; color: #1A1A1A;"><strong>Ordered Items:</strong></p>
          ${itemsHtml}
          <hr style="border: 0; border-top: 1px solid #E6E4DC; margin: 15px 0;">
          <p style="margin: 0 0 8px 0; color: #4A4A4A;"><strong>Delivery Address:</strong> ${order.customerAddress}, ${order.district || ''}</p>
          <p style="margin: 0; color: #1A1A1A;"><strong>Grand Total:</strong> <span style="font-weight: 600; color: #1A1A1A;">${order.grandTotal}</span></p>
        </div>
        
        <p style="color: #4A4A4A; font-size: 0.95rem; line-height: 1.6;">We will contact you shortly via phone/WhatsApp to confirm the shipping dispatch schedule.</p>
        <br>
        <p style="font-size: 0.8rem; color: #BDBBB4; margin: 0; border-top: 1px solid #E6E4DC; padding-top: 15px;">If you did not make this purchase, please immediately contact us at bdcraftera@gmail.com.</p>
      </div>
    `
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    
    if (res.ok) {
      console.log(`[Order Lifecycle] Confirmation email sent successfully to ${order.customerEmail} via Resend.`);
    } else {
      const errorText = await res.text();
      console.error(`[Order Lifecycle] Resend API returned error status ${res.status}:`, errorText);
    }
  } catch (err) {
    console.error('[Order Lifecycle] Failed to send email via Resend API:', err);
  }
}

/**
 * Sends a transactional SMS notification using Greenweb SMS gateway
 */
async function sendSmsViaGreenweb(config, order) {
  const token = config.smsGatewayToken;
  const to = order.customerPhone;
  const text = `Dear ${order.customerName}, your Craftera order ${order.orderRef} totaling ${order.grandTotal} is received! Our representative will call you in 12 hours. Thank you!`;
  
  // Build query endpoint URL for Greenweb SMS
  const url = `https://api.greenweb.com.bd/api.php?token=${encodeURIComponent(token)}&to=${encodeURIComponent(to)}&message=${encodeURIComponent(text)}`;
  
  try {
    const res = await fetch(url);
    if (res.ok) {
      const body = await res.text();
      console.log(`[Order Lifecycle] SMS alert sent successfully to ${to}. Gateway response:`, body);
    } else {
      console.error(`[Order Lifecycle] SMS Gateway returned error status: ${res.status}`);
    }
  } catch (err) {
    console.error('[Order Lifecycle] Failed to trigger Greenweb SMS request:', err);
  }
}
