import { Shield, Truck, RotateCcw, HeadphonesIcon } from 'lucide-react';

const features = [
  { icon: Shield, title: 'Achetez en confiance', description: 'Paiement sécurisé et protection acheteur' },
  { icon: Truck, title: 'Livraison rapide', description: 'Sous 24/48h en France métropolitaine' },
  { icon: RotateCcw, title: 'Retour gratuit', description: 'Sous 30 jours, satisfait ou remboursé' },
  { icon: HeadphonesIcon, title: 'Service client', description: 'Disponible 7j/7 par chat et email' },
];

export function TrustedSellers() {
  return (
    <section className="rounded-2xl hero-gradient border p-8 md:p-10">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, description }, index) => (
          <div key={title} className="group flex items-start gap-4 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 p-3 text-primary transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
