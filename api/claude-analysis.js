// api/claude-analysis.js
// Vercel serverless function: proxies Claude API calls (key stays server-side)

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  try {
    const { ticker, companyName, financialSummary } = req.body;

    const prompt = `You are a financial analyst. Analyze the following financial data for ${companyName} (${ticker}) and provide a concise but insightful analysis covering:

1. **Revenue & Growth Trends**: Key inflection points, CAGR, acceleration/deceleration
2. **Profitability**: Margin trajectory, operating leverage, any notable compression or expansion
3. **Balance Sheet Health**: Leverage trends, liquidity, capital allocation signals
4. **Cash Flow Quality**: FCF conversion, capex trends, working capital dynamics
5. **Notable Observations**: Any anomalies, one-time items, or strategic shifts visible in the numbers

Be specific with numbers. Reference years when calling out changes. Keep the total response under 600 words. Use markdown formatting with bold headers.

Financial Data:
${financialSummary}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(response.status).json({ error: err });
    }

    const data = await response.json();
    return res.status(200).json({ analysis: data.content[0].text });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
