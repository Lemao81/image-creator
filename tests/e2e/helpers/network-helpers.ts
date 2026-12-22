import { type AddressInfo, createServer } from 'node:net'

export async function closedPortBaseUrl(): Promise<string> {
  const server = createServer()
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  await new Promise<void>((resolve) => server.close(() => resolve()))

  return `http://127.0.0.1:${port}`
}
