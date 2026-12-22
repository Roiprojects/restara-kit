const features = [
  {
    icon: "🏗️",
    title: "Ergonomic Alignment",
    description: "A perfect balance of soft, firm, and omg"
  },
  {
    icon: "❄️",
    title: "So Cool",
    description: "Foams regulate the air flow so you keep sleeping"
  },
  {
    icon: "🔬",
    title: "Peace Labs",
    description: "Developed by visionary engineers & researchers"
  }
];

const FeaturesSection = () => {
  return (
    <section className="container mx-auto px-4 py-16 bg-background">
      <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-primary">
        What Sets our Mattresses Apart
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {features.map((feature, index) => (
          <div key={index} className="text-center">
            <div className="text-5xl mb-4">{feature.icon}</div>
            <h3 className="text-xl font-bold mb-2 text-primary">{feature.title}</h3>
            <p className="text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeaturesSection;
