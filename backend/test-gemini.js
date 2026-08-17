const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
(async () => {
  try {
    console.log("Using API KEY:", process.env.GEMINI_API_KEY.substring(0,5)+"...");
  } catch(e) {
    console.log(e.message);
  }
})();
