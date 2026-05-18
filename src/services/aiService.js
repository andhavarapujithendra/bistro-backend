const { GoogleGenerativeAI } = require('@google/generative-ai');
const { prisma } = require('../config/database');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || 'mock_key');

async function parseIntent(message, menuItems) {
  // If no real API key, return a mock response for testing
  if (!process.env.GOOGLE_GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY === 'mocked_key') {
    return [
      { action: 'add', menuItemId: menuItems[0]?.id, quantity: 1 }
    ];
  }

  const menuContext = menuItems.map(item => `${item.name} (ID: ${item.id})`).join(', ');

  const prompt = `You are an AI order assistant. The user will say what they want. Extract their intent into a JSON array of actions.
Valid actions: "add", "remove".
Available Menu Items: ${menuContext}

User message: "${message}"

Format the output STRICTLY as a JSON array of objects: [{"action": "add"|"remove", "menuItemId": "id", "quantity": number}].
Do not include markdown blocks or other text. Only valid JSON.`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();
    
    // Clean up potential markdown formatting
    if (text.startsWith('```json')) {
      text = text.slice(7, -3).trim();
    } else if (text.startsWith('```')) {
      text = text.slice(3, -3).trim();
    }

    const actions = JSON.parse(text);
    return Array.isArray(actions) ? actions : [];
  } catch (error) {
    console.error('Failed to parse Gemini response:', error);
    return [];
  }
}

async function processChatCommand(userId, message) {
  // 1. Fetch available menu items to provide context
  const menuItems = await prisma.menuItem.findMany();

  // 2. Parse intent with Gemini
  const actions = await parseIntent(message, menuItems);

  // 3. Apply actions to cart
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  for (const action of actions) {
    if (action.action === 'add') {
      const menuItem = menuItems.find(i => i.id === action.menuItemId);
      if (!menuItem) continue;

      await prisma.cartItem.upsert({
        where: { cartId_menuItemId: { cartId: cart.id, menuItemId: action.menuItemId } },
        update: { quantity: action.quantity },
        create: {
          cartId: cart.id,
          menuItemId: action.menuItemId,
          quantity: action.quantity,
          priceAtAddTime: menuItem.price
        }
      });
    } else if (action.action === 'remove') {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, menuItemId: action.menuItemId }
      });
    }
  }

  // 4. Return updated cart
  const updatedCart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { menuItem: true } } }
  });

  return { success: true, actions, cart: updatedCart };
}

module.exports = {
  processChatCommand
};
