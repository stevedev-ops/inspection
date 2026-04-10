import { apiFetch } from './api';
import { logError } from './logger';
import { getBusinessEmail } from './reportContacts';

/**
 * Simulates sending an invoice to a client.
 * In a production environment, this would call an external service like Resend/SendGrid.
 */
export async function sendClientInvoice(reportData) {
  try {
    const business = reportData.businesses;
    const email = getBusinessEmail(business);
    
    if (!email || email === '—') {
      console.warn("No valid email found for business, skipping invoice dispatch.");
      return { success: false, reason: 'No email' };
    }

    console.log(`[EmailService] Preparing invoice for ${email}...`);

    // 1. Log the attempt in System Activity
    await apiFetch('/inspections/system-activity-logs/', {
      method: 'POST',
      body: JSON.stringify({
        action: 'EMAIL_INVOICE_SENT',
        actor: reportData.inspector, // inspector is a user ID in Django model
        description: `Email invoice sent to ${email}`,
        metadata: JSON.stringify({
          target_email: email,
          amount: reportData.calculated_fee,
          business_id: reportData.business_id,
          inspection_id: reportData.id
        })
      })
    });

    // 2. Mocking the actual "Send" (In real life, we'd post to a mailing API)
    // We can also trigger the PDF generation to ensure it's "ready"
    // const pdf = await generateInspectionPDF(reportData); 

    return { 
      success: true, 
      recipient: email,
      amount: reportData.calculated_fee
    };

  } catch (err) {
    logError(err, { source: 'emailService', inspectionId: reportData?.id });
    return { success: false, error: err.message };
  }
}

export async function sendClientReport(reportData) {
  try {
    const business = reportData.businesses;
    const email = getBusinessEmail(business);
    
    if (!email || email === '—') {
      return { success: false, reason: 'No email' };
    }

    console.log(`[EmailService] Preparing inspection report for ${email}...`);

    await apiFetch('/inspections/system-activity-logs/', {
      method: 'POST',
      body: JSON.stringify({
        action: 'EMAIL_REPORT_SENT',
        actor: reportData.inspector,
        description: `Email report sent to ${email}`,
        metadata: JSON.stringify({
          target_email: email,
          business_id: reportData.business_id,
          inspection_id: reportData.id
        })
      })
    });

    return { 
      success: true, 
      recipient: email
    };

  } catch (err) {
    logError(err, { source: 'emailService', inspectionId: reportData?.id });
    return { success: false, error: err.message };
  }
}
