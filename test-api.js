const http = require('http');

http.get('http://localhost:1337/api/products?populate=*', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log(data);
  });
}).on('error', (err) => console.log('Error:', err.message));
