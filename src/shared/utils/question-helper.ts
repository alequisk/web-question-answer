import type { QuestionType } from "@/shared/types/question.type";

export const isQuestionAnswered = (question: QuestionType) => {
  return 'final_answer' in question && question.final_answer;
};

export const isQuestionUnanswered = (question: QuestionType) => {
  return !('final_answer' in question) || !question.final_answer;
};
