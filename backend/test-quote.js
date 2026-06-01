const fetch = require('node-fetch');

async function test() {
  // First login to get token
  const loginRes = await fetch('http://localhost:1337/api/auth/local', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'clientaccess24@gmail.com', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.jwt;

  console.log("Token:", token ? "Got token" : "No token");

  const payload = {
    data: {
      items: [
        {
          productId: "2",
          name: "Test Product",
          productLink: "http://localhost:8000/product/test",
          qty: 100,
          notes: "test"
        }
      ],
      targetDeliveryDate: null,
    }
  };

  const res = await fetch('http://localhost:1337/api/quote-requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  console.log("Status:", res.status);
  console.log("Response:", JSON.stringify(data, null, 2));
}

test();
