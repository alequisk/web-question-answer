import { api } from "@/shared/libs/api-client";
import { nanoid } from "nanoid";

type Question = {
  text: string;
  alternatives: string[]
};

export const createQuestion = async (question: Question) => {
  const questionWithId = {
    ...question,
    id: nanoid()
  };

  await api.post('/questions', { ...questionWithId });
};