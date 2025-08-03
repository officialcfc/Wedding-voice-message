import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("max-w-md", className)}>
        {title && (
          <DialogHeader>
            <DialogTitle className="text-center">{title}</DialogTitle>
          </DialogHeader>
        )}
        {children}
      </DialogContent>
    </Dialog>
  );
}

interface ModalIconProps {
  icon: React.ReactNode;
  bgColor?: string;
  iconColor?: string;
}

export function ModalIcon({ icon, bgColor = "bg-primary/10", iconColor = "text-primary" }: ModalIconProps) {
  return (
    <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4", bgColor)}>
      <div className={cn("text-2xl", iconColor)}>
        {icon}
      </div>
    </div>
  );
}
