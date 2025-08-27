import { createQuestion } from '@/shared/api/create-question';
import { describeImage } from '@/shared/api/get-image-description';
import { AuthButton } from '@/shared/components/auth/auth-button';
import { UploadImageModal } from '@/shared/components/forms/upload-image-modal';
import { DefaultLayout } from '@/shared/components/layouts/default-layout';
import { QuestionFilter, QuestionList } from '@/shared/components/lists/question-list';
import { useQuestions } from '@/shared/hooks/use-questions';
import { queryKeys } from '@/shared/libs/query-keys';
import { queryClient } from '@/shared/libs/tanstack-query-client';
import useAuthorizationCodePKCE from '@/shared/stores/use-auth-store';
import { addToast, Tab, Tabs, useDisclosure } from '@heroui/react';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/')({
  component: App,
})


function App() {
  const { isOpen, onOpenChange, onOpen, onClose } = useDisclosure();
  const [image, setImage] = useState<File | null>(null);
  const [questionsFilter, setQuestionsFilter] = useState<QuestionFilter>(QuestionFilter.ALL);
  const { data: questions } = useQuestions();
  const orKey = useAuthorizationCodePKCE(state => state.orKey);

  useEffect(() => {
    function handleImagePaste(event: ClipboardEvent) {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            setImage(file);
            onOpen();
          }
        }
      }
    }

    document.addEventListener('paste', handleImagePaste);
    return () => {
      document.removeEventListener('paste', handleImagePaste);
    };
  }, []);

  const onProcessImage = async () => {
    if (!image) return;

    setTimeout(() => {
      onClose();
    }, 1000);

    try {
      const question = await describeImage(image);
      await createQuestion(question);

      addToast({
        title: "Questão adicionada",
        description: "Veja sua questão na aba de pendentes.",
        color: "success"
      })
    } catch (error) {
      addToast({
        title: "Erro ao adicionar questão",
        description: (error as Error).message,
        color: "danger"
      });
    } finally {
      setImage(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.questions()
      })
    }
  }


  return (
    <DefaultLayout>
      <section className="max-w-4xl mx-auto p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-primary-700">Questões</h1>
          {/* <Button color="primary" variant="solid" startContent={<ImagePlus size={20} />}>
            Nova questão <Kbd keys={['ctrl']}>V</Kbd>
          </Button> */}
          { !orKey && <AuthButton />}
        </div>

        <Tabs aria-label="Menu questões" variant="underlined" color="primary" className="mt-2">
          <Tab key="all" title="Todas" onClick={() => setQuestionsFilter(QuestionFilter.ALL)} />
          <Tab key="pending" title="Pendentes" onClick={() => setQuestionsFilter(QuestionFilter.UNANSWERED)} />
          <Tab key="done" title="Concluídas" onClick={() => setQuestionsFilter(QuestionFilter.ANSWERED)} />
        </Tabs>

        <QuestionList questions={questions || []} filter={questionsFilter} />

      </section>
      <UploadImageModal onProcessImage={onProcessImage} isOpen={isOpen} onOpenChange={onOpenChange} image={image} />
    </DefaultLayout>
  )
}
