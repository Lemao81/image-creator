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

async function readResponse<Parsed>(
  schema: z.ZodType<Parsed>,
  response: Response,
): Promise<Parsed> {
  const body = await response.text()

  return parseResponse(schema, body)
}

export function parseImagesResponse(response: Response): Promise<ImagesResponse> {
  return readResponse(imagesResponseSchema, response)
}

export function parseModelsResponse(response: Response): Promise<ModelsResponse> {
  return readResponse(modelsResponseSchema, response)
}

export async function errorResponseMessage(response: Response): Promise<string | undefined> {
  const body = await response.text().catch(() => '')

  try {
    return parseResponse(errorResponseSchema, body).error.message
  } catch {
    return undefined
  }
}
