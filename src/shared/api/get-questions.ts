import { api } from "@/shared/libs/api-client";
import type { QuestionType } from "@/shared/types/question.type";

export const getQuestions = async (): Promise<QuestionType[]> => {
  const response = await api.get<QuestionType[]>("/questions?_sort=-id");
  return response.data;
};