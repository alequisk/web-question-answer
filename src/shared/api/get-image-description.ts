import { Env } from "@/shared/config/env";
import axios from "axios";
import { z } from 'zod';
import useAuthorizationCodePKCE from "../stores/use-auth-store";

const QuestionFormatSchema = z.object({
  text: z.string(),
  alternatives: z.array(z.string())
});

type QuestionFormatType = z.infer<typeof QuestionFormatSchema>;

const QUESTION_JSON_SCHEMA = {
  properties: {
    text: {
      description: "Question text",
      title: "Text",
      type: "string"
    },
    alternatives: {
      description: "Alternatives prefixed with alternative letter",
      items: { type: "string" },
      title: "Alternatives",
      type: "array"
    }
  },
  required: ["text", "alternatives"],
  title: "QuestionFormat",
  type: "object",
  additionalProperties: false
};

const toBase64 = (file: File) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
});

export async function describeImage(file: File): Promise<QuestionFormatType> {
  const imageBase64 = await toBase64(file) as string;
  const OpenRouterKey = useAuthorizationCodePKCE.getState().orKey;
  if (!OpenRouterKey) throw new Error("Você não possui um token de acesso");

  const response = await axios.post(Env.API_OPENROUTER_URL, {
    model: 'google/gemini-2.0-flash-001',
    messages: [{
      "role": "user", "content": [
        { "type": "text", "text": "Faça a transcrição do conteúdo escrito nessa questão bem formatado, onde você deve colocar qual a letra da alternativa no início da alternativa entre colchetes." },
        { "type": "image_url", "image_url": { "url": imageBase64 } }
      ]
    }],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "question",
        strict: true,
        schema: QUESTION_JSON_SCHEMA
      }
    }
  }, {
    headers: {
      Authorization: `Bearer ${OpenRouterKey}`,
      "Content-Type": "application/json"
    }
  });

  const data = response.data;
  const question = QuestionFormatSchema.parse(JSON.parse(data.choices[0].message.content));

  return question;
}