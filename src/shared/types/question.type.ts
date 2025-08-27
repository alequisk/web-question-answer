import z from "zod";

export const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  alternatives: z.array(z.string()),
  explanation: z.string().default(""),
  final_answer: z.string().default("")
})

export type QuestionType = z.infer<typeof QuestionSchema>;

const QuestionFormatSchema = z.object({
  text: z.string(),
  alternatives: z.array(z.string())
});

export type QuestionFormatType = z.infer<typeof QuestionFormatSchema>;