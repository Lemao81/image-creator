import type { z } from 'zod'
import type {
  imagesResponseSchema,
  modelsResponseSchema,
  responseImageSchema,
  responseUsageSchema,
} from '#/schemas/api-schemas'

export type ResponseImage = z.infer<typeof responseImageSchema>

export type ResponseUsage = z.infer<typeof responseUsageSchema>

export type ImagesResponse = z.infer<typeof imagesResponseSchema>

export type ModelsResponse = z.infer<typeof modelsResponseSchema>
