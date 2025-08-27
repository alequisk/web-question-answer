import { QueryClient } from "@tanstack/react-query"

const createClient = () => {
  const client = new QueryClient();
  return client;
};

export const queryClient = createClient();