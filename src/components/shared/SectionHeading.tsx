import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
  children?: ReactNode;
  align?: "left" | "center";
}

const SectionHeading = ({
  label,
  title,
  description,
  children,
  align = "center",
}: SectionHeadingProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`mb-12 ${align === "center" ? "text-center" : ""}`}
    >
      <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-4">
        {label}
      </span>
      <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
          {description}
        </p>
      )}
      {children}
    </motion.div>
  );
};

export default SectionHeading;
