import { Button } from '@electron-marketplace/ui';

interface QuickRepliesProps {
  onSelect: (text: string) => void;
}

const templates = [
  'Bonjour, puis-je vous aider ?',
  'Merci pour votre commande !',
  'Nous avons bien reçu votre message.',
  'Pouvez-vous me donner plus de détails ?',
  'Je vous envoie les informations sous peu.',
];

export function QuickReplies({ onSelect }: QuickRepliesProps) {
  return (
    <div className="flex flex-wrap gap-1.5 px-4 pb-2">
      {templates.map((text) => (
        <Button
          key={text}
          variant="secondary"
          size="sm"
          className="text-xs"
          onClick={() => onSelect(text)}
        >
          {text}
        </Button>
      ))}
    </div>
  );
}
