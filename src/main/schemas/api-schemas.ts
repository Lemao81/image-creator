import { z } from 'zod'

export const responseImageSchema = z.object({
  b64_json: z.string().nullish(),
  url: z.string().nullish(),
})

export const responseUsageSchema = z.object({
  input_tokens_details: z.object({
    text_tokens: z.number(),
    image_tokens: z.number(),
  }),
  output_tokens: z.number(),
})

export const imagesResponseSchema = z.object({
  data: z.array(responseImageSchema),
  usage: responseUsageSchema.optional().catch(undefined),
})

export const modelsResponseSchema = z.object({
  data: z.array(z.object({ id: z.string(), shutdown_date: z.string().nullish() })),
})

export const errorResponseSchema = z.object({
  error: z.object({ message: z.string() }),
})
