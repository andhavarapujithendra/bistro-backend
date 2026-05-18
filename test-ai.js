require('dotenv').config();
const { processChatCommand } = require('./src/services/aiService');

async function test() {
  console.log('Testing Gemini Intent Parsing...');
  // Provide a dummy user ID
  const userId = 'cmp8cg8z000004xuh95vl0fhl';
  
  const message = 'I want 2 burgers and 1 pasta';
  console.log(`Input Message: "${message}"`);
  
  try {
    const result = await processChatCommand(userId, message);
    console.log('\n--- SUCCESS ---');
    console.log('Parsed Actions:', JSON.stringify(result.actions, null, 2));
  } catch (err) {
    console.error('\n--- ERROR ---');
    console.error(err);
  }
}

test();
