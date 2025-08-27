import { addToast, Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@heroui/react";
import { useEffect, useRef, useState } from "react";

type UploadImageModalProps = {
  isOpen: boolean;
  onOpenChange: VoidFunction;
  image: File | null;
  onProcessImage: (file: File) => Promise<void>;
};

export const UploadImageModal = ({ isOpen, onOpenChange, image, onProcessImage }: UploadImageModalProps) => {
  const fileReaderRef = useRef<FileReader | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    if (!image) {
      setIsProcessing(false);
      setImageUrl(null);
      return;
    }
    if (image.type !== "image/jpeg" && image.type !== "image/png") {
      throw new Error("Invalid image type");
    }
    fileReaderRef.current = new FileReader();
    fileReaderRef.current.onload = () => {
      setImageUrl(fileReaderRef.current?.result as string);
    };
    fileReaderRef.current.readAsDataURL(image);
  }, [image]);

  if (!image) {
    return null;
  }

  const onAnswerQuestion = () => {
    setIsProcessing(true);
    
    addToast({
      title: "Processando questão",
      description: "Estamos processando sua questão, por favor aguarde.",
      color: "default"
    });

    onProcessImage(image);
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Imagem capturada</ModalHeader>
            <ModalBody>
              {imageUrl && <img src={imageUrl} alt="Image upload" />}
              <p>Essa será a imagem que irá ser processada e respondida.</p>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                Cancelar
              </Button>
              <Button color="primary" onPress={onAnswerQuestion} isLoading={isProcessing}>
                Responder Questão!
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};