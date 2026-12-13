import { isAxiosError } from 'axios'
import { data, replace, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router'
import { getSessionStatus, SuggestionClient } from '../../api'

const suggestions = new SuggestionClient()

type SuggestionError = {
  ok: false
  message: string
  field?: 'city' | 'order'
}

export async function adminPanelLoader({ request }: LoaderFunctionArgs) {
  const { signal } = request
  const status = await getSessionStatus(signal)

  if (status === 403) {
    return replace('/admin/login')
  }

  if (status !== 204) {
    throw new Error('Не удалось проверить сессию.')
  }

  return { suggestions: await suggestions.list(signal) }
}

export async function adminPanelAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const intent = form.get('intent')
  const id = Number(form.get('id'))
  const { signal } = request

  if (intent !== 'add' && intent !== 'edit' && intent !== 'delete' && intent !== 'swap') {
    return actionError(400, 'Неизвестное действие.')
  }

  if ((intent === 'edit' || intent === 'delete') && !isValidId(id)) {
    return actionError(400, 'Не удалось определить сохранённую запись.')
  }

  try {
    if (intent === 'swap') {
      const fromIndex = parseIndex(form.get('fromIndex'))
      const toIndex = parseIndex(form.get('toIndex'))
      const fromId = Number(form.get('fromId'))
      const toId = Number(form.get('toId'))

      if (fromIndex === undefined || toIndex === undefined || fromIndex === toIndex ||
        !isValidId(fromId) || !isValidId(toId)) {
        return actionError(400, 'Не удалось определить строки для перестановки.')
      }

      await suggestions.swap(fromIndex, toIndex, [fromId, toId], signal)
    } else if (intent === 'delete') {
      await suggestions.delete(id, signal)
    } else {
      const cityId = Number(form.get('cityId'))
      const order = Number(form.get('order'))

      if (!isValidId(cityId)) {
        return actionError(400, 'Выберите город из списка.', 'city')
      }

      if (!Number.isFinite(order) || order <= 0) {
        return actionError(400, 'Введите номер больше нуля.', 'order')
      }

      if (intent === 'add') {
        await suggestions.create({ cityId, order }, signal)
      } else {
        await suggestions.update(id, { cityId, order }, signal)
      }
    }

    return { ok: true } as const
  } catch (error) {
    if (signal.aborted) {
      throw error
    }

    const response = isAxiosError<{ code?: string }>(error) ? error.response : undefined

    if (response?.status === 401) {
      return replace('/admin/login')
    }

    switch (response?.data?.code) {
      case 'SUGGESTION_LIST_CHANGED':
        // Revalidate the list before allowing another move by index.
        return data<SuggestionError>({ ok: false, message: 'Список изменился. Повторите перестановку.' })
      case 'SUGGESTION_CITY_TAKEN':
        return actionError(409, 'Этот город уже есть в сохранённых.', 'city')
      case 'SUGGESTION_CITY_NOT_FOUND':
        return actionError(404, 'Город больше недоступен. Выберите другой.', 'city')
    }

    if (response?.status === 404) {
      return actionError(404, 'Запись уже удалена. Обновите страницу.')
    }

    return actionError(502, 'Не удалось выполнить действие. Попробуйте ещё раз.')
  }
}

function isValidId(id: number) {
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647
}

function parseIndex(value: FormDataEntryValue | null) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return

  const index = Number(value)
  return index <= 2_147_483_647 ? index : undefined
}

function actionError(status: number, message: string, field?: SuggestionError['field']) {
  return data<SuggestionError>({ ok: false, message, field }, { status })
}
