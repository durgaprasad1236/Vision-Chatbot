const axios = require('axios');
const config = require('../config/env');

const MAX_TITLE_LENGTH = 50;
const FALLBACK_LENGTH = 40;

/**
 * Asks the AI to generate a short conversation title from the first message.
 * Falls back to truncating the message if the API call fails.
 */
async function generateTitle(firstMessage) {
  try {
    const response = await axios.post(
      `${config.groq.baseUrl}/chat/completions`,
      {
        model: config.groq.model,
        messages: [
          {
            role: 'system',
            content:
              'Generate a short title (3-5 words) that summarizes the user message. ' +
              'Reply with ONLY the title, no quotes, no punctuation at the end.',
          },
          { role: 'user', content: firstMessage },
        ],
        max_tokens: 20,
        temperature: 0.5,
      },
      {
        headers: {
          Authorization: `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    const title = response.data?.choices?.[0]?.message?.content?.trim();

    if (title && title.length <= MAX_TITLE_LENGTH) {
      return title;
    }

    return truncateMessage(firstMessage);
  } catch {
    return truncateMessage(firstMessage);
  }
}

function truncateMessage(text) {
  const cleaned = text.replace(/\n/g, ' ').trim();

  if (cleaned.length <= FALLBACK_LENGTH) {
    return cleaned;
  }

  return cleaned.substring(0, FALLBACK_LENGTH).trimEnd() + '…';
}

module.exports = generateTitle;
