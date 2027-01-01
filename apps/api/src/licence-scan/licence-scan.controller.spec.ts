import { Test, TestingModule } from '@nestjs/testing';
import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { LicenceScanController } from './licence-scan.controller';

describe('LicenceScanController', () => {
  let controller: LicenceScanController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LicenceScanController],
    }).compile();

    controller = module.get<LicenceScanController>(LicenceScanController);
    process.env.ANTHROPIC_API_KEY = 'test-api-key';
    jest.restoreAllMocks();
  });

  afterEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
  });

  it('rejects invalid image payloads', async () => {
    await expect(controller.scan({ base64: '', mediaType: 'image/png' } as any)).rejects.toThrow(BadRequestException);
    await expect(controller.scan({ base64: 'abc123', mediaType: 'application/json' } as any)).rejects.toThrow(BadRequestException);
  });

  it('throws when the Anthropic API refuses the request', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: jest.fn().mockResolvedValue('invalid api key'),
    } as any);

    await expect(
      controller.scan({ base64: 'aGVsbG8=', mediaType: 'image/png' } as any),
    ).rejects.toThrow(BadGatewayException);
  });

  it('returns extracted text from a successful response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        content: [{ type: 'text', text: '{"firstName":"Jane"}' }],
      }),
    } as any);

    const result = await controller.scan({ base64: 'aGVsbG8=', mediaType: 'image/png' } as any);

    expect(result).toEqual({ text: '{"firstName":"Jane"}' });
  });
});
