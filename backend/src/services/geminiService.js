const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const modelName = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const model = genAI.getGenerativeModel({
  model: modelName,
  generationConfig: {
    responseMimeType: "application/json",
    responseSchema: {
      type: SchemaType.OBJECT,
      properties: {
        documents: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              documentIndex: { type: SchemaType.INTEGER },
              supplier: {
                type: SchemaType.OBJECT,
                properties: {
                  name: { type: SchemaType.STRING },
                  gstin: { type: SchemaType.STRING, nullable: true },
                  phone: { type: SchemaType.STRING, nullable: true },
                  address: { type: SchemaType.STRING, nullable: true }
                },
                required: ["name"]
              },
              invoice: {
                type: SchemaType.OBJECT,
                properties: {
                  invoiceNumber: { type: SchemaType.STRING, nullable: true },
                  billNumber: { type: SchemaType.STRING, nullable: true },
                  invoiceDate: { type: SchemaType.STRING, nullable: true },
                  dueDate: { type: SchemaType.STRING, nullable: true }
                },
              },
              items: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    productName: { type: SchemaType.STRING },
                    category: { type: SchemaType.STRING, nullable: true },
                    sku: { type: SchemaType.STRING, nullable: true },
                    barcode: { type: SchemaType.STRING, nullable: true },
                    quantity: { type: SchemaType.NUMBER },
                    unit: { type: SchemaType.STRING, nullable: true },
                    unitPrice: { type: SchemaType.NUMBER },
                    discount: { type: SchemaType.NUMBER, nullable: true },
                    taxPercent: { type: SchemaType.NUMBER, nullable: true },
                    taxAmount: { type: SchemaType.NUMBER, nullable: true },
                    lineTotal: { type: SchemaType.NUMBER }
                  },
                  required: ["productName", "quantity", "unitPrice", "lineTotal"]
                }
              },
              summary: {
                type: SchemaType.OBJECT,
                properties: {
                  subtotal: { type: SchemaType.NUMBER },
                  discount: { type: SchemaType.NUMBER, nullable: true },
                  tax: { type: SchemaType.NUMBER, nullable: true },
                  roundOff: { type: SchemaType.NUMBER, nullable: true },
                  grandTotal: { type: SchemaType.NUMBER }
                },
                required: ["grandTotal"]
              }
            },
            required: ["documentIndex", "supplier", "invoice", "items", "summary"]
          }
        }
      },
      required: ["documents"]
    }
  }
});

const MULTI_DOCUMENT_EXTRACTION_PROMPT = `
You are an invoice extraction engine for a wholesale grocery purchase management system.

The provided input may contain:
1. One invoice.
2. Multiple invoice files.
3. One image containing multiple physical invoices/bills.
4. Multiple pages belonging to one invoice.

Your job is to identify every distinct invoice/bill and return each as a separate document object.

CRITICAL RULES:
1. Never merge two different invoices into one document.
2. Never merge invoices from different suppliers.
3. If multiple bills appear in one image, identify each bill separately.
4. If multiple files are provided, determine which files/pages belong to the same invoice.
5. Multiple pages belonging to the same invoice must remain one document.
6. Every distinct invoice must become exactly one document object.
7. Each document must have its own supplier, invoice number, date, products, quantities, prices, and totals.
8. Never combine product lines from different invoices.
9. Never use information from one invoice to fill missing information on another invoice.
10. Return null when information is unavailable.
11. The purchase/unit price must represent the actual rate charged to the buyer. If both MRP and purchase rate are present, use the purchase rate for unitPrice.
12. For each product, predict and assign a suitable wholesale grocery product category (e.g., Spices, Pulses, Rice, Edible Oil, Cleaning Supplies, Personal Care, Dairy, Dry Fruits, Beverages, etc.).
13. Return ONLY the structured JSON matching the provided schema.
`;

exports.extractInvoices = async (files) => {
  const contents = files.map(file => ({
    inlineData: {
      mimeType: file.mimetype,
      data: file.buffer.toString('base64')
    }
  }));

  const result = await model.generateContent([
    ...contents,
    MULTI_DOCUMENT_EXTRACTION_PROMPT
  ]);

  const responseText = result.response.text();
  try {
    return JSON.parse(responseText);
  } catch (error) {
    console.error("Failed to parse Gemini output:", responseText);
    throw new Error("Failed to parse AI output");
  }
};
