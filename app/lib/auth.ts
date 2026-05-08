import { SignJWT, jwtVerify } from 'jose'

// Секретный ключ для подписи токенов
// В реальном проекте должен быть в .env и быть длинным случайным строкой
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'edusteam_secret_key_change_in_production'
)

// Тип даних які зберігаємо в токені
type TokenPayload = {
  id: number
  email: string
  role?: "student" | "teacher"
}

// Создаёт JWT токен с данными пользователя, живёт 7 дней
export async function signToken(payload: TokenPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(secret)

  return token
}

// Проверяет токен и возвращает данные из него
// Если токен невалидный или просрочен — возвращает null
export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as TokenPayload
  } catch {
    return null
  }
}
