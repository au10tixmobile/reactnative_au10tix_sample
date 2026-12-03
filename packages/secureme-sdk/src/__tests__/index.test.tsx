import { SecuremeSdk } from '../index';

describe('SecuremeSdk', () => {
  describe('start', () => {
    it('should throw error for invalid JSON workflow response', async () => {
      const invalidJson = 'not a json string';
      await expect(SecuremeSdk.start(invalidJson, {}, {})).rejects.toThrow(
        'Invalid workFlowResponse'
      );
    });

    it('should validate flow configuration', async () => {
      const validJson = '{"sessionId": "123"}';
      await expect(SecuremeSdk.start(validJson, {}, {})).rejects.toThrow(
        'Flow must contain android or ios config'
      );
    });
  });
});
