import {
  ReactNode,
  useState,
  cloneElement,
  isValidElement,
  ReactElement,
} from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Button,
  useDisclosure,
  ButtonProps,
  PressEvent,
} from "@heroui/react";

export type backdrop = "opaque" | "blur" | "transparent" | undefined;

type ModalDialogProps = {
  button: ReactNode;
  /**
   * Initialized backdrop
   * @default "opaque"
   */
  defaultBackdrop?: backdrop;

  title?: string;
  header?: ReactNode;
  body?: ReactNode;
  footer?: ReactNode;
};

export default function ModalDialog({
  button,
  defaultBackdrop = "opaque",
  title,
  header,
  body,
  footer,
}: ModalDialogProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [backdrop, setBackdrop] = useState<backdrop>(defaultBackdrop);

  const handleOpen = () => {
    setBackdrop(defaultBackdrop);
    onOpen();
  };

  const renderTrigger = () => {
    if (button && isValidElement(button)) {
      // 2. Cast to ReactElement with your specific Props interface
      const buttonElement = button as ReactElement<ButtonProps>;

      return cloneElement(buttonElement, {
        onClick: (e: PressEvent | React.MouseEvent) => {
          // Now TypeScript knows 'props' exists and contains 'onPress'
          if (buttonElement.props.onPress) {
            buttonElement.props.onPress(e as PressEvent);
          }
          handleOpen();
        },
      });
    }
    if (button) {
      return (
        <div role="none" onClick={handleOpen}>
          {button}
        </div>
      );
    }

    return (
      <Button
        key={"modal-default-button"}
        className="capitalize"
        color="warning"
        variant="flat"
        onPress={handleOpen}
      >
        {"DefaultButton"}
      </Button>
    );
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">{renderTrigger()}</div>

      <Modal backdrop={backdrop} isOpen={isOpen} onClose={onClose}>
        <ModalContent>
          {() => (
            <>
              {/* === HEADER SLOT === */}
              {header ? (
                header
              ) : (
                <ModalHeader className="flex flex-col !px-3">
                  {title}
                </ModalHeader>
              )}

              {/* === BODY SLOT === */}
              {body ? body : <ModalBody />}

              {/* === FOOTER SLOT === */}
              {footer}
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
