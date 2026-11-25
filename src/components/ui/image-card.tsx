"use client";

import { useContext } from "react";
import Image from "next/image";
import { Modal, useOverlayState } from "@heroui/react";
import { CarouselContext } from "./carousel";

interface ImageCardProps {
  title: string;
  imageSrc: string;
  index: number;
  footerContent?: React.ReactNode;
  layout?: boolean;
  className?: string;
  imageClassName?: string;
}

export function ImageCard({
  title,
  imageSrc,
  index,
  footerContent,
  className = "",
  imageClassName = "",
}: ImageCardProps) {
  const { onCardClose } = useContext(CarouselContext);
  const state = useOverlayState({
    onOpenChange: (isOpen) => {
      if (!isOpen) onCardClose(index);
    },
  });

  return (
    <Modal state={state}>
      <button
        type="button"
        onClick={state.open}
        className={`relative flex h-80 w-56 flex-col justify-between overflow-hidden rounded-3xl p-6 text-left md:h-[30rem] md:w-80 ${className}`}
      >
        <div className="absolute inset-x-0 top-0 z-10 h-1/2 bg-gradient-to-b from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 z-10 h-1/2 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        <div className="prose z-20 rounded-none p-0 text-start md:prose-xl">
          <h3 className="text-white">{title}</h3>
        </div>

        <div className="z-20 rounded-none p-0">{footerContent}</div>

        <Image
          src={imageSrc}
          alt={title}
          fill
          className={`absolute inset-0 object-cover ${imageClassName}`}
        />
      </button>

      <Modal.Backdrop variant="blur">
        <Modal.Container size="lg" scroll="outside">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>{title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="p-0">
              <Image
                src={imageSrc}
                alt={title}
                height={300}
                width={700}
                className="max-h-96 rounded-b-xl object-cover"
              />
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
