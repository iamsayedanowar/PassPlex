import { Shield, Zap, Settings2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PasswordGenerator from "@/components/PasswordGenerator";

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-background via-background to-muted">
      <Navbar />
      
      <main className="container mx-auto flex-1 px-4 py-12 lg:py-16">
        <div className="mb-12 text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary border border-primary/20">
            <Shield className="h-4 w-4" />
            100% Client-Side • Zero Data Collection
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight">
            Secure Password Generator
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Create cryptographically strong passwords and passphrases with advanced customization. 
            All generation happens locally in your browser.
          </p>
        </div>
        
        <PasswordGenerator />
        
        <div className="mt-16 grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-foreground">Private & Secure</h3>
            <p className="text-sm text-muted-foreground">
              Your passwords are generated locally using Web Crypto API. Nothing leaves your device.
            </p>
          </div>
          
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-foreground">Instant Generation</h3>
            <p className="text-sm text-muted-foreground">
              Generate unlimited passwords instantly with real-time strength analysis and crack time estimates.
            </p>
          </div>
          
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
              <Settings2 className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-foreground">Fully Customizable</h3>
            <p className="text-sm text-muted-foreground">
              Fine-tune length, character types, and exclusions. Or use quick presets for common scenarios.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
