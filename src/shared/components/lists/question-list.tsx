import { generateAnswer } from "@/shared/api/generate-answer";
import { removeQuestion } from "@/shared/api/remove-question";
import { saveQuestionAnswer } from "@/shared/api/save-question-answer";
import { queryKeys } from "@/shared/libs/query-keys";
import { queryClient } from "@/shared/libs/tanstack-query-client";
import type { QuestionType } from "@/shared/types/question.type";
import { isQuestionAnswered, isQuestionUnanswered } from "@/shared/utils/question-helper";
import { addToast, Button, Card, CardBody, CardFooter, CardHeader, Chip, Tooltip } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Trash2 } from "lucide-react";


export enum QuestionFilter {
  ALL = "all",
  ANSWERED = "answered",
  UNANSWERED = "unanswered"
}


type QuestionListProps = {
  questions: QuestionType[]
  filter: QuestionFilter
}

export const QuestionList = ({ questions, filter }: QuestionListProps) => {
  const { mutate: generateAnswerMutate, isPending: isPendingGenerate } = useMutation({
    mutationFn: generateAnswer,
    onSuccess: async (data, { id }) => {
      await saveQuestionAnswer({
        explanation: data.explanation,
        final_answer: data.final_answer,
        id
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.questions()
      });

      addToast({
        title: "Resposta gerada",
        description: "A resposta foi gerada com sucesso.",
        color: "success"
      });
    },
    onError: () => {
      addToast({
        title: "Erro ao gerar resposta",
        description: "Ocorreu um erro ao tentar gerar a resposta.",
        color: "danger"
      });
    }
  });

  const { mutate: removeQuestionMutate } = useMutation({
    mutationFn: removeQuestion,
    onSuccess: () => {
      addToast({
        title: "Questão removida",
        description: "A questão foi removida com sucesso.",
        color: "success"
      })
    },
    onError: () => {
      addToast({
        title: "Erro ao remover questão",
        description: "Ocorreu um erro ao tentar remover a questão.",
        color: "danger"
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.questions()
      });
    }
  });

  const onRemoveQuestion = (id: string) => {
    removeQuestionMutate(id);
  };

  const filteredQuestions = questions.filter((question) => {
    if (filter === QuestionFilter.ANSWERED) {
      return isQuestionAnswered(question);
    }
    if (filter === QuestionFilter.UNANSWERED) {
      return isQuestionUnanswered(question);
    }

    return true;
  });


  if (filteredQuestions.length === 0) {
    return <p className="text-center">Nenhuma questão encontrada.</p>;
  }

  return (
    <div className="space-y-4">
      {filteredQuestions.map((question) => {
        return (
          <Card key={question.id}>
            <CardHeader className="flex justify-between">
              <Chip color={isQuestionAnswered(question) ? "success" : "warning"} variant="solid">
                {isQuestionAnswered(question) ? "Respondida!" : "Não Respondida"}
              </Chip>
              <div className="flex gap-2">
                <Tooltip content="Responder essa questão usando IA">
                  <Button variant="flat" color="primary" isLoading={isPendingGenerate} onPress={() => generateAnswerMutate({ id: question.id, text: question.text, alternatives: question.alternatives })} isIconOnly>
                    <Sparkles size={16} />
                  </Button>
                </Tooltip>
                <Tooltip content="Remover Questão">
                  <Button variant="light" color="danger" isIconOnly onPress={() => onRemoveQuestion(question.id)}>
                    <Trash2 size={18} />
                  </Button>
                </Tooltip>
              </div>
            </CardHeader>
            <CardBody>
              <div className="flex gap-4">
                {isQuestionAnswered(question) && (
                  <div className="w-24 text-center space-y-2">
                    <h3 className="font-medium text-sm">Resposta Correta</h3>
                    <Chip color="default">{question.final_answer}</Chip>
                  </div>
                )}
                <h3 className="font-medium text-sm">Texto</h3>
                <div>
                  <p className="line-clamp-2">{question.text}</p>
                  <h3></h3>
                  <div>
                    <ul>
                      {question.alternatives.map((alt, index) => (
                        <li key={index} className="line-clamp-1">{alt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </CardBody>
            <CardFooter className="flex justify-end">
              <p className="text-sm line-clamp-1">Adicionada em {new Date().toLocaleDateString()}</p>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
};