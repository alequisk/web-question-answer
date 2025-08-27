import { api } from "../libs/api-client";

type SaveQuestionAnswerParams = {
  id: string;
  explanation: string;
  final_answer: string;
}

export const saveQuestionAnswer = async ({
  id,
  explanation,
  final_answer
}: SaveQuestionAnswerParams) => {
  await api.patch(`/questions/${id}`, {
    explanation,
    final_answer
  });
};