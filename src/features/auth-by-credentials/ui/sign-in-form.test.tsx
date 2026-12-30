import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSessionStore } from '@/entities/session'
import { SignInForm } from './sign-in-form'

const fillForm = async (idInstance: string, apiTokenInstance: string) => {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('idInstance'), idInstance)
  await user.type(screen.getByLabelText('apiTokenInstance'), apiTokenInstance)
  await user.click(screen.getByRole('button', { name: 'Войти' }))
}

describe('SignInForm', () => {
  beforeEach(() => {
    useSessionStore.getState().signOut()
    vi.restoreAllMocks()
  })

  it('validates fields before calling the API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<SignInForm />)

    await fillForm('abc', ' ')

    expect(screen.getByText('idInstance состоит только из цифр')).toBeInTheDocument()
    expect(screen.getByText('Укажите apiTokenInstance')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('signs in when the instance is authorized', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ stateInstance: 'authorized' })),
    )
    render(<SignInForm />)

    await fillForm('1101000001', 'test-token')

    expect(useSessionStore.getState().credentials).toEqual({
      apiUrl: 'https://api.green-api.com',
      idInstance: '1101000001',
      apiTokenInstance: 'test-token',
    })
  })

  it('shows an error when the instance is not authorized in Telegram', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ stateInstance: 'notAuthorized' })),
    )
    render(<SignInForm />)

    await fillForm('1101000001', 'test-token')

    expect(await screen.findByRole('alert')).toHaveTextContent('Инстанс не авторизован в Telegram')
    expect(useSessionStore.getState().credentials).toBeNull()
  })
})
