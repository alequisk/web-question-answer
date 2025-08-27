import { Env } from "@/shared/config/env";
import type { QuestionFormatType } from "@/shared/types/question.type";
import axios from "axios";
import z from "zod";
import useAuthorizationCodePKCE from "../stores/use-auth-store";

const SYSTEM_PROMPT = `
Você é um especialista em avaliar questões de múltipla escolha. Sua tarefa é analisar a questão fornecida e identificar qual alternativa está correta, fornecendo uma justificativa clara e concisa.
## Formato de Entrada
A questão será fornecida no seguinte formato:
{
  'text': '[TEXTO DA QUESTÃO]',
  'alternatives': [
    '[A] [ALTERNATIVA A]',
    '[B] [ALTERNATIVA B]',
    '[C] [ALTERNATIVA C]',
    '[D] [ALTERNATIVA D]',
    '[E] [ALTERNATIVA E]'
  ]
}
## Instruções para Resposta

Analise cuidadosamente o texto da questão
Avalie cada alternativa em relação ao conceito perguntado
Identifique a alternativa correta
Forneça uma justificativa em 2-3 frases explicando por que essa é a resposta correta

Formato de Resposta
Resposta Correta: [LETRA DA ALTERNATIVA]
Justificativa: [Explicação clara e concisa em 2-3 frases sobre por que essa alternativa está correta]
`


const RESPONSE_SCHEMA = {
  properties: {
    final_answer: {
      description: "Correct answer item, should be A, B, C, D, or E",
      title: "Final Answer",
      type: "string"
    },
    explanation: {
      description: "Explanation of correct answer in few sentences",
      title: "Explanation",
      type: "string"
    }
  },
  required: ["final_answer", "explanation"],
  title: "Response",
  type: "object",
  additionalProperties: false
}

const ResponseSchema = z.object({
  final_answer: z.string().min(1).max(1).regex(/^[A-E]$/),
  explanation: z.string()
});

export const generateAnswer = async (question: QuestionFormatType & { id: string }) => {
  const OpenRouterKey = useAuthorizationCodePKCE.getState().orKey;
  if (!OpenRouterKey) throw new Error("OpenRouterKey is not set");

  const response = await axios.post(Env.API_OPENROUTER_URL, {
    model: 'openai/o4-mini-high',
    messages: [{
      role: 'system',
      content: SYSTEM_PROMPT.trim()
    },
    {
      role: 'user',
      content: JSON.stringify(question)
    }],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "response",
        strict: true,
        schema: RESPONSE_SCHEMA
      }
    }
  }, {
    headers: {
      Authorization: `Bearer ${OpenRouterKey}`,
      "Content-Type": "application/json"
    }
  });

  const data = response.data.choices[0].message.content;
  const result = ResponseSchema.parse(JSON.parse(data));

  return result;
}