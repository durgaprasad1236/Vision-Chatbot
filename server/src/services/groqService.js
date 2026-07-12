const axios = require('axios');
const config = require('../config/env');
const AppError = require('../utils/AppError');

const SYSTEM_PROMPT = `You are Vision, a helpful, friendly, and knowledgeable AI assistant. 
Provide clear, accurate, and well-structured responses. 
Use markdown formatting when appropriate — including headings, lists, code blocks, and bold text.
Be concise but thorough. If you don't know something, say so honestly.`;

const client = axios.create({
  baseURL: config.groq.baseUrl,
  timeout: config.groq.timeout,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.groq.apiKey}`,
  },
});

/**
 * Sends a conversation to Groq and returns the assistant's reply.
 * Retries once on 429 (rate limit) with exponential backoff.
 */
async function getCompletion(messages, retryCount = 0) {
  const payload = {
    model: config.groq.model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages,
    ],
    temperature: 0.7,
    max_tokens: 2048,
  };

  try {
    const response = await client.post('/chat/completions', payload);

    const reply = response.data?.choices?.[0]?.message?.content;

    if (!reply) {
      throw AppError.internal('Received empty response from AI model.');
    }

    return reply.trim();
  } catch (err) {
    if (err instanceof AppError) throw err;

    // Retry on rate limit
    if (err.response?.status === 429 && retryCount < config.groq.maxRetries) {
      const delay = Math.pow(2, retryCount) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return getCompletion(messages, retryCount + 1);
    }

    // Map known HTTP errors to user-friendly messages
    if (err.response) {
      const status = err.response.status;
      const errorMap = {
        401: 'Invalid API key. Please check your GROQ_API_KEY.',
        402: 'API quota exceeded. Please check your Groq account.',
        429: 'Rate limit reached. Please wait a moment and try again.',
        503: 'AI model is temporarily unavailable. Please try again later.',
      };

      const message = errorMap[status] || `AI service error (HTTP ${status}).`;
      throw AppError.serviceUnavailable(message);
    }

    // Network / timeout errors
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      throw AppError.serviceUnavailable(
        'Request timed out. The AI model is taking too long to respond.'
      );
    }

    if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
      throw AppError.serviceUnavailable(
        'Unable to reach AI service. Please check your internet connection.'
      );
    }

    throw AppError.internal('An unexpected error occurred while contacting the AI.');
  }
}

module.exports = { getCompletion };
