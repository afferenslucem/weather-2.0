import { Pixel } from '@react-pixel-ui/react'
import { Form, replace, useActionData, useNavigation, type ActionFunctionArgs } from 'react-router'
import { login } from '../../api'
import { useDarkScheme } from '../../hooks'
import { Page } from '../../layout'
import './AdminPanel.css'

export async function adminLoginAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData()
  const username = formData.get('username')
  const password = formData.get('password')

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return { error: 'Введите логин и пароль.' }
  }

  try {
    const status = await login(username, password, request.signal)

    if (status === 204) {
      return replace('/admin/')
    }

    if (status === 401) {
      return { error: 'Неверный логин или пароль.' }
    }
  } catch (error) {
    if (request.signal.aborted) {
      throw error
    }
  }

  return { error: 'Не удалось войти. Попробуйте ещё раз.' }
}

export function AdminLoginPage() {
  const actionData = useActionData<typeof adminLoginAction>()
  const { state } = useNavigation()
  const isDark = useDarkScheme()
  const isPending = state !== 'idle'

  return (
    <Page>
      <Pixel key={isDark ? 'dark' : 'light'} size={2}>
        <Form method="post" className="admin-panel">
          <h1>Вход в панель администратора</h1>

          <label>
            Логин
            <input name="username" autoComplete="username" required />
          </label>

          <label>
            Пароль
            <input type="password" name="password" autoComplete="current-password" required />
          </label>

          {actionData?.error && !isPending && <p role="alert">{actionData.error}</p>}

          <button type="submit" disabled={isPending}>
            {isPending ? 'Вход…' : 'Войти'}
          </button>
        </Form>
      </Pixel>
    </Page>
  )
}
