// Інтеграція з локальною LLM Llama 3 через Ollama
// Ollama за замовчуванням слухає на http://localhost:11434
// Запустити: ollama run llama3

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3";

type LlamaDecision = {
  approved: boolean;
  reason: string;
};

// Відправляємо дані викладача на аналіз до Llama 3
// LLM вирішує чи схвалювати реєстрацію на основі спеціалізації та біо
export async function askLlamaToApproveTeacher(teacherData: {
  firstName: string;
  lastName: string;
  email: string;
  specialization?: string;
  bio?: string;
}): Promise<LlamaDecision> {
  const prompt = `
Ти — система верифікації викладачів освітньої платформи EduSteam.
Твоє завдання: перевірити заявку на реєстрацію викладача і вирішити чи варто її схвалити.

Дані заявника:
- Ім'я: ${teacherData.firstName} ${teacherData.lastName}
- Email: ${teacherData.email}
- Спеціалізація: ${teacherData.specialization || "не вказана"}
- Про себе: ${teacherData.bio || "не вказано"}

Критерії схвалення:
1. Вказана хоча б якась спеціалізація або досвід у біо
2. Email виглядає як академічний або корпоративний (хоча це не обов'язково)
3. Дані виглядають правдоподібно і не є спамом

Відповідь має бути ТІЛЬКИ у форматі JSON (без пояснень, тільки JSON):
{"approved": true, "reason": "коротке пояснення"} або {"approved": false, "reason": "коротке пояснення"}
`.trim();

  try {
    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.1, // Низька варіативність — нам потрібна стабільна відповідь
        },
      }),
      // Таймаут 30 секунд — LLM може думати довго
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`Ollama повернула статус ${response.status}`);
    }

    const data = await response.json();
    const text: string = data.response || "";

    // Парсимо JSON з відповіді LLM
    // LLM може додати зайвий текст, тому шукаємо JSON через регулярку
    const jsonMatch = text.match(/\{[^{}]*"approved"[^{}]*\}/);
    if (!jsonMatch) {
      throw new Error("LLM не повернула JSON у потрібному форматі");
    }

    const result = JSON.parse(jsonMatch[0]);
    return {
      approved: result.approved === true,
      reason: result.reason || "Рішення прийнято",
    };
  } catch (error) {
    console.error("Помилка при зверненні до Llama 3:", error);
    // Якщо LLM недоступна — залишаємо рішення на потім (manual review)
    return {
      approved: false,
      reason: "LLM недоступна — заявка потребує ручного розгляду",
    };
  }
}
