import type { z } from 'zod'
import {
  errorResponseSchema,
  imagesResponseSchema,
  modelsResponseSchema,
} from '#/schemas/api-schemas'
import type { ImagesResponse, ModelsResponse } from '#/types/api-types'

function unexpectedResponse(problem: string): Error {
  return new Error(`Image API sent an unexpected response: ${problem}`)
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body)
  } catch {
    throw unexpectedResponse('not JSON')
  }
}

function firstProblem(error: z.ZodError): string {
  const [issue] = error.issues
  const problem = issue.message.replace(/^Invalid input: /, '')

  return issue.path.length > 0 ? `${issue.path.join('.')}: ${problem}` : problem
}

function parseResponse<Parsed>(schema: z.ZodType<Parsed>, body: string): Parsed {
  const result = schema.safeParse(parseJson(body))
  if (!result.success) {
    throw unexpectedResponse(firstProblem(result.error))
  }

  return result.data
}

export function parseImagesResponse(body: string): ImagesResponse {
  return parseResponse(imagesResponseSchema, body)
}

export function parseModelsResponse(body: string): ModelsResponse {
  return parseResponse(modelsResponseSchema, body)
}

export function errorResponseMessage(body: string): string | undefined {
  try {
    return parseResponse(errorResponseSchema, body).error.message
  } catch {
    return undefined
  }
}
