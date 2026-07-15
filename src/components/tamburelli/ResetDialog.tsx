import { RotateCcw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface Props {
  onReset: () => void;
}

export function ResetDialog({ onReset }: Props) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-12 gap-2 border-destructive/40 bg-destructive/10 hover:bg-destructive/20 text-destructive-foreground uppercase tracking-widest text-xs sm:text-sm"
          aria-label="Azzera la partita"
        >
          <RotateCcw className="h-5 w-5" aria-hidden />
          Reset partita
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-neutral-900 border-white/10 text-white">
        <AlertDialogHeader>
          <AlertDialogTitle>Azzerare la partita?</AlertDialogTitle>
          <AlertDialogDescription className="text-white/70">
            Verranno azzerati punteggi, nomi e battitore. L'azione non è reversibile.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-white/5 border-white/20 text-white hover:bg-white/10">
            Annulla
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onReset}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Conferma reset
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
