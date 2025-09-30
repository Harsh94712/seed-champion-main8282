import { ContactForm } from "./ContactForm";

export const Contact = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Contact Us</h2>
        <p className="text-muted-foreground mt-1">Get in touch with the Agronova team</p>
      </div>

      <div className="flex justify-center">
        <ContactForm />
      </div>
    </div>
  );
};