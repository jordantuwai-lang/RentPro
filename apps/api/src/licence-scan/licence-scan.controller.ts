import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Logger,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk.guard';

interface AnthropicContentBlock {
  type: string;
  text?: string;
}

@Controller('licence-scan')
@UseGuards(ClerkAuthGuard)
export class LicenceScanController {
  private readonly logger = new Logger(LicenceScanController.name);

  @Post()
  async scan(@Body() body: { base64: string; mediaType: string }) {
    const base64 = typeof body?.base64 === 'string' ? body.base64.trim() : '';
    const mediaType = typeof body?.mediaType === 'string' ? body.mediaType.trim() : '';

    if (!base64 || !mediaType || !mediaType.startsWith('image/')) {
      throw new BadRequestException('A valid image payload is required.');
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new BadGatewayException('Anthropic API key is not configured.');
    }

    this.logger.debug(`Request received, mediaType: ${mediaType}, base64 length: ${base64.length}`);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: mediaType, data: base64 },
              },
              {
                type: 'text',
                text: 'This is an Australian drivers licence. Extract the following fields and return ONLY a valid JSON object with no markdown, no explanation, and no backticks:\n{\n  "firstName": "",\n  "lastName": "",\n  "licenceNumber": "",\n  "licenceExpiry": "YYYY-MM-DD",\n  "dob": "YYYY-MM-DD",\n  "address": "",\n  "suburb": "",\n  "postcode": ""\n}\nIf a field cannot be clearly found, leave it as an empty string. All dates must be in YYYY-MM-DD format.',
              },
            ],
          },
        ],
      }),
    });

    this.logger.debug(`Anthropic response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(`Anthropic licence scan failed (${response.status}): ${errorText}`);
      throw new BadGatewayException('Licence scan failed while contacting Anthropic.');
    }

    const data = await response.json() as { content?: AnthropicContentBlock[] };
    const text = data.content?.find((b) => b.type === 'text')?.text ?? '';

    return { text };
  }
}
