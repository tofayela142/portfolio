import { Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border/50 bg-card/30">
      <div className="container-narrow px-4 py-12">
        <div className="flex flex-col items-center gap-6">
          <div>
            <h4 className="font-heading font-semibold text-foreground mb-3 text-center">Connect</h4>
            <div className="flex gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
              >
                <Github size={20} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="mailto:contact@torikul.dev"
                className="p-2 rounded-lg bg-secondary text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>

          <div className="w-full text-center">
            <Link to="/all-users" className="text-sm text-primary hover:underline">
              View all portfolio users
            </Link>
          </div>

          <div className="pt-4 border-t border-border/50 w-full text-center space-y-1">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Sheikh Torikul Islam. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground/60">
              Developed by Sheikh Torikul Islam
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
