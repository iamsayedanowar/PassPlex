import { Shield, Lock, Code } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">100% Secure</span>
            </div>
            <p className="text-sm text-muted-foreground">
              All passwords are generated locally in your browser. Nothing is ever sent to a server.
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">Cryptographically Strong</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Uses Web Crypto API to generate truly random, secure passwords.
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">Open Source</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with modern web technologies. Privacy-first design.
            </p>
          </div>
        </div>
        
        <div className="mt-8 border-t border-border pt-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-2">
            <div className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} PassPlex. All rights reserved.
            </div>

            <div className="text-sm text-muted-foreground">
              Designed by{' '}
              <a
                href="https://github.com/iamsayedanowar"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                iamsayedanowar
              </a>{' '}
              and contributed by{' '}
              <a
                href="https://github.com/0x98c9"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                0x98c9
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
