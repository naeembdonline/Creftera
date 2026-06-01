const email = `b2bclient_${Date.now()}@example.com`;
const password = 'Password123!';

async function verifyFlow() {
  console.log("=== B2B REGISTRATION AND SNAPSHOT VERIFICATION ===");
  console.log(`Registering new client: ${email}`);

  // 1. Register Client
  const registerPayload = {
    email,
    password,
    companyName: 'Grand Palace Hotels',
    contactName: 'Jane Doe',
    contactPhone: '+8801911223344',
    tradeLicenseOrVat: 'VAT-8829471',
    countryRegion: 'Bangladesh'
  };

  const regRes = await fetch('http://localhost:1337/api/b2b/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registerPayload)
  });

  const regData = await regRes.json();
  console.log("Registration Status:", regRes.status);
  
  if (!regRes.ok) {
    console.error("Registration failed:", regData);
    return;
  }

  const token = regData.jwt;
  console.log("JWT token retrieved successfully.");

  // 2. Submit Quote Request
  console.log("\nSubmitting Quote Request...");
  const quotePayload = {
    data: {
      items: [
        {
          name: 'Handcrafted Rattan Chair',
          qty: 75,
          notes: 'Standard sage finish with bespoke padding'
        }
      ],
      targetDeliveryDate: '2026-07-20'
    }
  };

  const quoteRes = await fetch('http://localhost:1337/api/quote-requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(quotePayload)
  });

  const quoteData = await quoteRes.json();
  console.log("Quote Submission Status:", quoteRes.status);
  
  if (!quoteRes.ok) {
    console.error("Quote submission failed:", quoteData);
    return;
  }

  console.log("\nQuote Request created successfully in backend.");
  console.log("Returned Data Attributes (Populating clientDetails and items):");

  // Re-fetch the newly created quote with clientDetails populated to verify
  const quoteId = quoteData.data.id;
  const verifyRes = await fetch(`http://localhost:1337/api/quote-requests/${quoteId}?populate=*`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const verifyData = await verifyRes.json();

  console.log(JSON.stringify(verifyData.data.attributes, null, 2));

  console.log("\n=== FLOW SUCCESSFUL ===");
}

verifyFlow().catch(console.error);
