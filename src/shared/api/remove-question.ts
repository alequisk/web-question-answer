import { api } from "@/shared/libs/api-client";

export const removeQuestion = async (id: string) => {
  await api.delete(`/questions/${id}`);
};