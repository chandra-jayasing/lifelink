const http = require('http');

http.get('http://localhost:3000/search-blood?group=A%2B&location=', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    console.log('BODY:', data);
  });
}).on('error', err => {
  console.log('HTTP ERROR:', err.message);
});
