import { useQuery } from "@tanstack/react-query";
import { getQuestions } from "../api/get-questions";
import { queryKeys } from "../libs/query-keys";

export const useQuestions = () => useQuery({
  queryKey: queryKeys.questions(),
  queryFn: getQuestions
})