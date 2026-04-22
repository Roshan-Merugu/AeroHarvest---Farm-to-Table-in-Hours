import { motion } from 'framer-motion';

const steps = [
  {
    number: '01',
    title: 'Farmers List Produce',
    description: 'Farmers add freshly harvested produce with pricing, quantity, and real-time freshness status.',
    color: 'bg-primary/10 text-primary',
  },
  {
    number: '02',
    title: 'Restaurants Order',
    description: 'Restaurants browse, compare, and place orders for the freshest ingredients available near them.',
    color: 'bg-secondary/10 text-secondary',
  },
  {
    number: '03',
    title: 'Drone Delivers',
    description: 'AeroHarvest coordinates drone-based pickup and delivery, getting produce to kitchens in hours.',
    color: 'bg-accent/20 text-accent-foreground',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-muted/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-3">How It Works</p>
          <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Three Steps to Ultra-Fresh Produce
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${step.color} font-heading text-2xl font-bold`}>
                {step.number}
              </div>
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-border" />
              )}
              <h3 className="font-heading text-xl font-semibold text-foreground mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
