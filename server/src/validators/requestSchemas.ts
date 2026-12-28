import { z } from 'zod';

export const validateRequestSchema = z.object({
  input: z
    .string({
      required_error: 'Please provide an "input" string containing one identifier per line.',
      invalid_type_error: '"input" must be a string.',
    })
    .max(200_000, 'Input payload is too large (maximum 200 KB per request).'),
});

export type ValidateRequestBody = z.infer<typeof validateRequestSchema>;
