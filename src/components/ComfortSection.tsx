import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import lifestyleImage from "@/assets/lifestyle-comfort.jpg";
import sleepHopeImage from "@/assets/sleep-hope-bridge.jpg";
import energizeImage from "@/assets/energize-recharge.jpg";

const comfortBlocks = [
  {
    id: 1,
    title: "Early to bed and early to rise makes a man healthy, wealthy, and wise.",
    description: "Susdoit mattress, sapien finibu placerat tincidunt, lorem dolor finibus ipsum, vel imperdiet lorem eros euis odio. Pellentesque habitant morbi tristique senectus et netus et malesuada fames prurient.",
    bgColor: "bg-cyan-100",
    textAlign: "left"
  },
  {
    id: 2,
    title: "The best bridge between despair and hope is a good night's sleep",
    description: "Maecenas suscipit, ipsum aenibus placerat tincidunt, lorem dolor senibus ipsum, vel imperdiet lorem eros euis odio. Pellentesque habitant morbi tristique senectus et netus et malesuada fames prurient.",
    bgColor: "bg-blue-50",
    textAlign: "right"
  },
  {
    id: 3,
    title: "Recharge and energize your body and soul with a nice sleep on soft bed",
    description: "Integer nec tempor nulla. Donec at eros purus. Praesellus id vitae ante, sed accumsan urna. Etiam euismod tellus in ligula blandit, quis varius erat massa. Cras placerat lectus nunc, eget condimentum nulla.",
    bgColor: "bg-cyan-50",
    textAlign: "left"
  }
];

const ComfortSection = () => {
  return (
    <section className="container mx-auto px-4 py-16">
      <div className="space-y-0">
        {comfortBlocks.map((block, index) => (
          <div
            key={block.id}
            className={`grid md:grid-cols-2 gap-0 ${index % 2 === 1 ? "md:flex-row-reverse" : ""}`}
          >
            {/* Image */}
            <div
              className={`min-h-[300px] overflow-hidden ${
                index % 2 === 1 ? "md:order-2" : ""
              }`}
            >
              <img 
                src={index === 0 ? lifestyleImage : index === 1 ? sleepHopeImage : energizeImage} 
                alt={block.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div
              className={`${block.bgColor} p-8 md:p-12 flex flex-col justify-center ${
                index % 2 === 1 ? "md:order-1" : ""
              }`}
            >
              <h3 className={`text-2xl md:text-3xl font-bold mb-4 text-primary-dark ${block.textAlign === "right" ? "text-right" : ""}`}>
                {block.title}
              </h3>
              <p className={`text-muted-foreground mb-6 leading-relaxed ${block.textAlign === "right" ? "text-right" : ""}`}>
                {block.description}
              </p>
              <div className={block.textAlign === "right" ? "text-right" : ""}>
                <Link to="/products">
                  <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Know More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ComfortSection;
