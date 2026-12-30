import { createGreenApiClient } from './client'
import { GreenApiError, getGreenApiErrorMessage } from './errors'

const credentials = {
  apiUrl: 'https://api.green-api.com/',
  idInstance: '1101000001',
  apiTokenInstance: 'test-token',
}

const mockFetch = (status: number, body: string) =>
  vi.fn<typeof fetch>().mockResolvedValue(new Response(body || null, { status }))

const calledUrl = (fetchMock: ReturnType<typeof mockFetch>) => String(fetchMock.mock.calls[0]?.[0])

describe('createGreenApiClient', () => {
  it('sends a message with the documented URL and body', async () => {
    const fetchMock = mockFetch(200, JSON.stringify({ idMessage: 'abc' }))
    const client = createGreenApiClient(credentials, fetchMock)

    await expect(client.sendMessage({ chatId: '10000000', message: 'Привет' })).resolves.toEqual({
      idMessage: 'abc',
    })

    expect(calledUrl(fetchMock)).toBe(
      'https://api.green-api.com/waInstance1101000001/sendMessage/test-token',
    )
    const init = fetchMock.mock.calls[0]?.[1]
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({ chatId: '10000000', message: 'Привет' })
  })

  it('passes receiveTimeout as a query parameter', async () => {
    const fetchMock = mockFetch(200, '')
    const client = createGreenApiClient(credentials, fetchMock)

    await client.receiveNotification(20)

    expect(calledUrl(fetchMock)).toBe(
      'https://api.green-api.com/waInstance1101000001/receiveNotification/test-token?receiveTimeout=20',
    )
  })

  it.each(['', 'null', '{"unexpected":true}'])(
    'returns null when there are no notifications (%s)',
    async (body) => {
      const client = createGreenApiClient(credentials, mockFetch(200, body))
      await expect(client.receiveNotification(5)).resolves.toBeNull()
    },
  )

  it('deletes a notification by receiptId', async () => {
    const fetchMock = mockFetch(200, JSON.stringify({ result: true }))
    const client = createGreenApiClient(credentials, fetchMock)

    await expect(client.deleteNotification(42)).resolves.toEqual({ result: true })
    expect(calledUrl(fetchMock)).toBe(
      'https://api.green-api.com/waInstance1101000001/deleteNotification/test-token/42',
    )
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('DELETE')
  })

  it('sends phone number as integer to checkAccount', async () => {
    const fetchMock = mockFetch(200, JSON.stringify({ exist: true, chatId: '10000000' }))
    const client = createGreenApiClient(credentials, fetchMock)

    await client.checkAccount('77001234567')

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      phoneNumber: 77001234567,
    })
  })

  it('throws GreenApiError on non-2xx responses', async () => {
    const client = createGreenApiClient(credentials, mockFetch(401, ''))

    const error = await client.getStateInstance().catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(GreenApiError)
    expect((error as GreenApiError).isUnauthorized).toBe(true)
    expect(getGreenApiErrorMessage(error)).toBe('Неверный idInstance или apiTokenInstance')
  })
})
