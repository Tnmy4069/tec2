// Simple JWT decoder for debugging
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGNmM2RkYjM3OWQzNmFiZGE2NzE1ZTEiLCJlbWFpbCI6ImFkbWluQHRlYzIwMjUuY29tIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzU4NDEyNTcyLCJleHAiOjE3NTkwMTczNzJ9.Yv2_aWVFa3hZvDwH63ZBJ41H2Dl0O14g7LULKbxeN3k"

try {
  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString())
  console.log('JWT Payload:', JSON.stringify(payload, null, 2))
} catch (error) {
  console.error('Error decoding JWT:', error)
}
